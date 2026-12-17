import { useParams } from 'react-router-dom';
import { useState } from 'react';
import { useAsyncQuery } from '../../controller/useAsyncQuery';
import {
  EmptyMessage,
  LoadingMessage,
  NotFoundMessage,
  ReadErrorMessage,
} from '../../components/QueryStateView';
import { FactoryHeaderTabs } from '../../components/FactoryHeaderTabs';
import { useQueryService } from '../../model/queryServiceContext';
import { useAuth } from '../../model/authContextDef';
import { canOperateFactoryLogs } from '../../model/authTypes';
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
  const queryService = useQueryService();
  const { currentUser } = useAuth();
  const [refreshTick, setRefreshTick] = useState(0);
  const canOperate = canOperateFactoryLogs(currentUser, factoryId);
  const queryState = useAsyncQuery<FactoryAnomaliesData>(
    queryService,
    `factory-anomalies:${factoryId}:${refreshTick}`,
    async () => {
      const factory = await queryService.getFactoryById(factoryId);
      if (!factory) {
        return { status: 'not-found', message: `找不到工廠「${factoryId}」。` };
      }
      const sensors = await queryService.getSensorsByFactory(factoryId);
      const sensorAnomalies = await Promise.all(sensors.map(async (sensor) => ({
        sensor,
        anomalies: await queryService.getAnomaliesBySensor(factoryId, sensor.id),
      })));
      return { status: 'ready', data: { factory, sensors: sensorAnomalies } };
    },
  );

  const sensorsHref = `/factories/${encodeURIComponent(factoryId)}/sensors`;
  if (queryState.status === 'loading') {
    return (
      <section className="page-section">
        <LoadingMessage label="正在載入工廠異常…" />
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
      if (!currentUser) {
        throw new Error('請先登入後再更新異常處理情況。');
      }
      updateInput = { ...input, updatedBy: currentUser.id };
    }
    await queryService.updateAnomaly(factoryId, sensorId, anomaly.id, updateInput);
    setRefreshTick((tick) => tick + 1);
  }

  return (
    <section className="page-section" aria-label="工廠異常">
      <FactoryHeaderTabs factory={factory} activeTab="anomalies" />
      {rows.length === 0 ? (
        <EmptyMessage title="此工廠目前沒有異常。" />
      ) : (
        <FactoryAnomalyTable
          factoryId={factory.id}
          rows={rows}
          canOperate={canOperate}
          onUpdateAnomaly={updateAnomaly}
        />
      )}
    </section>
  );
}
