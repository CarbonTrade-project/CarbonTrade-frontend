import { useCallback, useState } from 'react';
import { useAsyncQuery } from '../../controller/useAsyncQuery';
import { useAuth } from '../../model/authContextDef';
import { canOperateFactoryLogs } from '../../model/authTypes';
import { useQueryService } from '../../model/queryServiceContext';
import type {
  AnomalyRecord,
  AnomalyResolutionStatus,
  FactorySummary,
  QueryState,
  SensorDetails,
  SensorLogEntry,
} from '../../model/types';

export interface SensorLogPageData {
  readonly factory: FactorySummary;
  readonly sensor: SensorDetails;
  readonly entries: readonly SensorLogEntry[];
  readonly anomalies: readonly AnomalyRecord[];
}

export interface SensorLogControllerResult {
  readonly queryState: QueryState<SensorLogPageData>;
  readonly canUpdateAnomalies: boolean;
  confirmAnomalyResolution: (
    anomaly: AnomalyRecord,
    resolutionStatus: AnomalyResolutionStatus,
  ) => Promise<void>;
}

export function useSensorLogController(
  factoryId: string,
  sensorId: string,
): SensorLogControllerResult {
  const queryService = useQueryService();
  const { currentUser } = useAuth();
  const [refreshTick, setRefreshTick] = useState(0);

  const canUpdateAnomalies = canOperateFactoryLogs(currentUser, factoryId);

  const queryState = useAsyncQuery<SensorLogPageData>(
    queryService,
    `sensor-log:${factoryId}:${sensorId}:${refreshTick}:${currentUser?.id ?? 'guest'}`,
    async () => {
      const [factory, sensor, entries, anomalies] = await Promise.all([
        queryService.getFactoryById(factoryId),
        queryService.getSensorById(factoryId, sensorId),
        queryService.getSensorLog(factoryId, sensorId),
        queryService.getAnomaliesBySensor(factoryId, sensorId),
      ]);

      if (!factory) {
        return {
          status: 'not-found',
          message: `找不到工廠「${factoryId}」。`,
        };
      }

      if (!sensor) {
        return {
          status: 'not-found',
          message: `${factory.name} 找不到感測器「${sensorId}」。`,
        };
      }

      return {
        status: 'ready',
        data: { factory, sensor, entries, anomalies },
      };
    },
  );

  const assertCanOperate = useCallback(() => {
    if (!canUpdateAnomalies || !currentUser) {
      throw new Error(
        '只有所屬員工或廠區負責人可以更新異常處理情況。',
      );
    }
    return currentUser;
  }, [canUpdateAnomalies, currentUser]);

  const confirmAnomalyResolution = useCallback(
    async (
      anomaly: AnomalyRecord,
      resolutionStatus: AnomalyResolutionStatus,
    ): Promise<void> => {
      assertCanOperate();
      await queryService.updateAnomaly(factoryId, sensorId, anomaly.id, {
        resolutionStatus,
      });
      setRefreshTick((tick) => tick + 1);
    },
    [assertCanOperate, queryService, factoryId, sensorId],
  );

  return {
    queryState,
    canUpdateAnomalies,
    confirmAnomalyResolution,
  };
}
