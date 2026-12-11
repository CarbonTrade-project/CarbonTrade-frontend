import { useCallback, useState } from 'react';
import { useAsyncQuery } from '../../controller/useAsyncQuery';
import { useAuth } from '../../model/authContextDef';
import { canOperateFactoryLogs } from '../../model/authTypes';
import { useQueryService } from '../../model/queryServiceContext';
import type {
  AnomalyRecord,
  AnomalyResolutionStatus,
  CreateAnomalyInput,
  CreateSensorLogInput,
  EmployeeRecord,
  FactorySummary,
  QueryState,
  SensorDetails,
  SensorLogEntry,
  UpdateAnomalyInput,
  UpdateSensorLogInput,
} from '../../model/types';

export interface SensorLogPageData {
  readonly factory: FactorySummary;
  readonly sensor: SensorDetails;
  readonly entries: readonly SensorLogEntry[];
  readonly anomalies: readonly AnomalyRecord[];
  readonly employees: readonly EmployeeRecord[];
}

export interface SensorLogControllerResult {
  readonly queryState: QueryState<SensorLogPageData>;
  readonly canOperateLogs: boolean;
  readonly currentUserId: string | null;
  readonly currentUserName: string | null;
  createLog: (input: CreateSensorLogInput) => Promise<void>;
  updateLog: (logId: string, input: UpdateSensorLogInput) => Promise<void>;
  createAnomaly: (input: CreateAnomalyInput) => Promise<void>;
  updateAnomaly: (
    anomalyId: string,
    input: UpdateAnomalyInput,
  ) => Promise<void>;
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

  const canOperateLogs = canOperateFactoryLogs(currentUser, factoryId);

  const queryState = useAsyncQuery<SensorLogPageData>(
    queryService,
    `sensor-log:${factoryId}:${sensorId}:${refreshTick}:${currentUser?.id ?? 'guest'}`,
    async () => {
      const [factory, sensor, entries, anomalies, employees] = await Promise.all([
        queryService.getFactoryById(factoryId),
        queryService.getSensorById(factoryId, sensorId),
        queryService.getSensorLog(factoryId, sensorId),
        queryService.getAnomaliesBySensor(factoryId, sensorId),
        queryService.getEmployeesByFactory(factoryId),
      ]);

      if (!factory) {
        return {
          status: 'not-found',
          message: `Factory "${factoryId}" does not exist.`,
        };
      }

      if (!sensor) {
        return {
          status: 'not-found',
          message: `Sensor "${sensorId}" does not exist at ${factory.name}.`,
        };
      }

      return {
        status: 'ready',
        data: { factory, sensor, entries, anomalies, employees },
      };
    },
  );

  const assertCanOperate = useCallback(() => {
    if (!canOperateLogs || !currentUser) {
      throw new Error(
        'Only an assigned Employee or the Factory Owner can modify sensor logs and anomalies.',
      );
    }
    return currentUser;
  }, [canOperateLogs, currentUser]);

  const createLog = useCallback(
    async (input: CreateSensorLogInput): Promise<void> => {
      assertCanOperate();
      await queryService.createSensorLog(factoryId, sensorId, input);
      setRefreshTick((tick) => tick + 1);
    },
    [assertCanOperate, queryService, factoryId, sensorId],
  );

  const updateLog = useCallback(
    async (logId: string, input: UpdateSensorLogInput): Promise<void> => {
      assertCanOperate();
      await queryService.updateSensorLog(factoryId, sensorId, logId, input);
      setRefreshTick((tick) => tick + 1);
    },
    [assertCanOperate, queryService, factoryId, sensorId],
  );

  const createAnomaly = useCallback(
    async (input: CreateAnomalyInput): Promise<void> => {
      assertCanOperate();
      await queryService.createAnomaly(factoryId, sensorId, input);
      setRefreshTick((tick) => tick + 1);
    },
    [assertCanOperate, queryService, factoryId, sensorId],
  );

  const updateAnomaly = useCallback(
    async (anomalyId: string, input: UpdateAnomalyInput): Promise<void> => {
      assertCanOperate();
      await queryService.updateAnomaly(factoryId, sensorId, anomalyId, input);
      setRefreshTick((tick) => tick + 1);
    },
    [assertCanOperate, queryService, factoryId, sensorId],
  );

  const confirmAnomalyResolution = useCallback(
    async (
      anomaly: AnomalyRecord,
      resolutionStatus: AnomalyResolutionStatus,
    ): Promise<void> => {
      const user = assertCanOperate();
      const nextHandlers = anomaly.handlerEmployeeIds.includes(user.id)
        ? anomaly.handlerEmployeeIds
        : [...anomaly.handlerEmployeeIds, user.id];
      await queryService.updateAnomaly(factoryId, sensorId, anomaly.id, {
        resolutionStatus,
        handlerEmployeeIds: nextHandlers,
      });
      setRefreshTick((tick) => tick + 1);
    },
    [assertCanOperate, queryService, factoryId, sensorId],
  );

  return {
    queryState,
    canOperateLogs,
    currentUserId: currentUser?.id ?? null,
    currentUserName: currentUser?.displayName ?? null,
    createLog,
    updateLog,
    createAnomaly,
    updateAnomaly,
    confirmAnomalyResolution,
  };
}
