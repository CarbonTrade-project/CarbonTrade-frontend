import { useParams } from 'react-router-dom';
import { useState } from 'react';
import { useAsyncQuery } from '../../controller/useAsyncQuery';
import { useDebouncedValue } from '../../controller/useDebouncedValue';
import {
  EmptyMessage,
  NotFoundMessage,
  ReadErrorMessage,
  TableSkeleton,
} from '../../components/QueryStateView';
import { useApiClient } from '../../api/apiClientContext';
import {
  getAnomaliesByFactory,
  updateAnomaly as updateAnomalyApi,
} from '../../api/endpoints/anomaly.api';
import { getFactoryById } from '../../api/endpoints/factory.api';
import {
  deleteSensor as deleteSensorApi,
  getSensorsByFactory,
  updateSensor as updateSensorApi,
} from '../../api/endpoints/sensor.api';
import { FactoryHeaderTabs } from '../../components/FactoryHeaderTabs';
import { useAuth } from '../../model/authContextDef';
import {
  canManageFactoryAssets,
  canOperateFactoryLogs,
  isDevAuthBypassEnabled,
} from '../../model/authTypes';
import type {
  AnomalyRecord,
  FactorySummary,
  SensorDetails,
  UpdateAnomalyInput,
  UpdateSensorInput,
} from '../../model/types';
import { SensorDrawer } from '../sensor-list/SensorDrawer';
import {
  FactoryAnomalyTable,
  type AnomalyTableRow,
} from './FactoryAnomalyTable';

interface FactoryAnomaliesData {
  readonly factory: FactorySummary;
  readonly sensors: readonly SensorDetails[];
  readonly anomalies: readonly AnomalyRecord[];
}

export function FactoryAnomaliesPage() {
  const { factoryId = '' } = useParams();
  const client = useApiClient();
  const { currentUser } = useAuth();
  const [refreshTick, setRefreshTick] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [drawerState, setDrawerState] = useState<{
    readonly sensorId: string;
    readonly expandLog: boolean;
    readonly openLogId?: string;
  } | null>(null);
  const debouncedSearch = useDebouncedValue(searchQuery.trim(), 300);
  const canOperate = canOperateFactoryLogs(currentUser, factoryId);
  const canManageSensors = canManageFactoryAssets(currentUser, factoryId);
  const queryState = useAsyncQuery<FactoryAnomaliesData>(
    client,
    `factory-anomalies:${factoryId}:${debouncedSearch}:${refreshTick}`,
    async () => {
      const [factory, sensors, anomalies] = await Promise.all([
        getFactoryById(client, factoryId),
        getSensorsByFactory(client, factoryId),
        getAnomaliesByFactory(client, factoryId, debouncedSearch || undefined),
      ]);
      if (!factory) {
        return { status: 'not-found', message: `找不到工廠「${factoryId}」。` };
      }
      return { status: 'ready', data: { factory, sensors, anomalies } };
    },
  );

  const sensorsHref = `/factories/${encodeURIComponent(factoryId)}/sensors`;
  if (queryState.status === 'loading') {
    return (
      <section className="page-section">
        <TableSkeleton rows={5} columns={5} label="正在載入工廠異常…" />
      </section>
    );
  }
  if (queryState.status === 'error') {
    return (
      <section className="page-section">
        <ReadErrorMessage
          message={queryState.message}
          backLink={{ label: '返回感測器', href: sensorsHref }}
        />
      </section>
    );
  }
  if (queryState.status === 'not-found') {
    return (
      <section className="page-section">
        <NotFoundMessage
          message={queryState.message}
          backLink={{ label: '返回工廠列表', href: '/' }}
        />
      </section>
    );
  }
  if (queryState.status === 'empty') {
    return (
      <section className="page-section">
        <EmptyMessage title="目前沒有工廠資料。" />
      </section>
    );
  }

  const { factory, sensors, anomalies } = queryState.data;
  const sensorMap = new Map(sensors.map((sensor) => [sensor.id, sensor]));
  const rows: AnomalyTableRow[] = anomalies.flatMap((anomaly) => {
    const sensor = sensorMap.get(anomaly.sensorId);
    return sensor ? [{ anomaly, sensor }] : [];
  });
  const activeSensor = drawerState
    ? sensorMap.get(drawerState.sensorId) ?? null
    : null;

  async function updateSensor(sensorId: string, input: UpdateSensorInput) {
    await updateSensorApi(client, factoryId, sensorId, input);
    setRefreshTick((tick) => tick + 1);
  }

  async function deleteSensor(sensorId: string) {
    await deleteSensorApi(client, factoryId, sensorId);
    setDrawerState(null);
    setRefreshTick((tick) => tick + 1);
  }

  async function updateAnomaly(
    sensorId: string,
    anomaly: AnomalyRecord,
    input: UpdateAnomalyInput,
  ) {
    let updateInput = input;
    if (input.resolutionStatus !== undefined) {
      if (!currentUser && !isDevAuthBypassEnabled()) {
        throw new Error('請先登入後再更新異常處理情況。');
      }
      updateInput = { ...input, updatedBy: currentUser?.id ?? 'DEV-MOCK' };
    }
    await updateAnomalyApi(client, factoryId, sensorId, anomaly.id, updateInput);
    setRefreshTick((tick) => tick + 1);
  }

  return (
    <section className="page-section" aria-label="工廠異常">
      <FactoryHeaderTabs factory={factory} activeTab="anomalies" />
      <div className="tab-panel">
        <div className="list-toolbar">
          <div className="filter-bar">
            <div className="filter-control">
              <label htmlFor="anomaly-search-filter" className="meta-label">
                搜尋異常編號、感測器、類型或描述
              </label>
              <input
                id="anomaly-search-filter"
                type="search"
                className="filter-input"
                placeholder="例如：ANM-101、S-101、超標"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
              />
            </div>
            <p className="filter-count numeric" aria-live="polite">
              共 {rows.length} 筆
            </p>
          </div>
        </div>

        {rows.length === 0 ? (
          <EmptyMessage
            title={searchQuery.trim() ? '找不到符合條件的異常紀錄' : '此工廠目前沒有異常。'}
            description={
              searchQuery.trim()
                ? `沒有符合「${searchQuery.trim()}」的異常紀錄。`
                : undefined
            }
          />
        ) : (
          <FactoryAnomalyTable
            rows={rows}
            canOperate={canOperate}
            onSelectSensor={(sensor) =>
              setDrawerState({ sensorId: sensor.id, expandLog: false })
            }
            onSelectLog={(sensor, logId) =>
              setDrawerState({
                sensorId: sensor.id,
                expandLog: true,
                openLogId: logId,
              })
            }
            onUpdateAnomaly={updateAnomaly}
          />
        )}
      </div>

      {activeSensor && drawerState ? (
        <SensorDrawer
          key={`${activeSensor.id}:${drawerState.openLogId ?? ''}:${drawerState.expandLog}`}
          factoryId={factory.id}
          factoryName={factory.name}
          sensor={activeSensor}
          canManage={canManageSensors}
          initialExpandLog={drawerState.expandLog}
          initialOpenLogId={drawerState.openLogId}
          onUpdateSensor={updateSensor}
          onDeleteSensor={deleteSensor}
          onClose={() => setDrawerState(null)}
        />
      ) : null}
    </section>
  );
}