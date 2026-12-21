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
  getAnomaliesBySensor,
  updateAnomaly as updateAnomalyApi,
} from '../../api/endpoints/anomaly.api';
import { getFactoryById } from '../../api/endpoints/factory.api';
import { getSensorsByFactory } from '../../api/endpoints/sensor.api';
import { FactoryHeaderTabs } from '../../components/FactoryHeaderTabs';
import { useAuth } from '../../model/authContextDef';
import {
  canOperateFactoryLogs,
  isDevAuthBypassEnabled,
} from '../../model/authTypes';
import type { AnomalyRecord, FactorySummary, SensorDetails, UpdateAnomalyInput } from '../../model/types';
import {
  FactoryAnomalyTable,
  type AnomalyTableRow,
} from './FactoryAnomalyTable';

interface SensorAnomalies {
  readonly sensor: SensorDetails;
  readonly anomalies: readonly AnomalyRecord[];
}

interface FactoryAnomaliesData {
  readonly factory: FactorySummary;
  readonly sensors: readonly SensorAnomalies[];
}

export function FactoryAnomaliesPage() {
  const { factoryId = '' } = useParams();
  const client = useApiClient();
  const { currentUser } = useAuth();
  const [refreshTick, setRefreshTick] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebouncedValue(searchQuery.trim(), 300);
  const canOperate = canOperateFactoryLogs(currentUser, factoryId);
  const queryState = useAsyncQuery<FactoryAnomaliesData>(
    client,
    `factory-anomalies:${factoryId}:${debouncedSearch}:${refreshTick}`,
    async () => {
      const factory = await getFactoryById(client, factoryId);
      if (!factory) {
        return { status: 'not-found', message: `找不到工廠「${factoryId}」。` };
      }
      const sensors = await getSensorsByFactory(client, factoryId);
      const sensorAnomalies = await Promise.all(sensors.map(async (sensor) => ({
        sensor,
        anomalies: await getAnomaliesBySensor(
          client,
          factoryId,
          sensor.id,
          debouncedSearch || undefined,
        ),
      })));
      return { status: 'ready', data: { factory, sensors: sensorAnomalies } };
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

  const { factory, sensors } = queryState.data;
  const rows: AnomalyTableRow[] = sensors.flatMap(({ sensor, anomalies }) =>
    anomalies.map((anomaly) => ({ anomaly, sensor })),
  );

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
            factoryId={factory.id}
            rows={rows}
            canOperate={canOperate}
            onUpdateAnomaly={updateAnomaly}
          />
        )}
      </div>
    </section>
  );
}
