import { useCallback, useMemo, useState } from 'react';
import { useApiClient } from '../../api/apiClientContext';
import { getFactoryById } from '../../api/endpoints/factory.api';
import {
  createSensor as createSensorApi,
  deleteSensor as deleteSensorApi,
  getSensorsByFactory,
  updateSensor as updateSensorApi,
} from '../../api/endpoints/sensor.api';
import { useAsyncQuery } from '../../controller/useAsyncQuery';
import { useDebouncedValue } from '../../controller/useDebouncedValue';
import { useAuth } from '../../model/authContextDef';
import { canManageFactoryAssets } from '../../model/authTypes';
import type {
  CreateSensorInput,
  FactorySummary,
  QueryState,
  SensorDetails,
  UpdateSensorInput,
} from '../../model/types';

export interface SensorListPageData {
  readonly factory: FactorySummary;
  readonly sensors: readonly SensorDetails[];
}

export interface SensorListControllerResult {
  readonly queryState: QueryState<SensorListPageData>;
  readonly sensorIdQuery: string;
  readonly setSensorIdQuery: (query: string) => void;
  readonly filteredSensors: readonly SensorDetails[];
  readonly canManageSensors: boolean;
  createSensor: (input: CreateSensorInput) => Promise<void>;
  updateSensor: (sensorId: string, input: UpdateSensorInput) => Promise<void>;
  deleteSensor: (sensorId: string) => Promise<void>;
}

export function useSensorListController(
  factoryId: string,
): SensorListControllerResult {
  const client = useApiClient();
  const { currentUser } = useAuth();
  const [refreshTick, setRefreshTick] = useState(0);
  const [filterState, setFilterState] = useState<{
    readonly factoryId: string;
    readonly query: string;
  }>({
    factoryId,
    query: '',
  });

  const canManageSensors = canManageFactoryAssets(currentUser, factoryId);

  // Automatically clears the sensor ID filter when factoryId changes.
  const sensorIdQuery =
    filterState.factoryId === factoryId ? filterState.query : '';
  const debouncedSensorQuery = useDebouncedValue(sensorIdQuery.trim(), 300);

  const setSensorIdQuery = (query: string) => {
    setFilterState({ factoryId, query });
  };

  const queryState = useAsyncQuery<SensorListPageData>(
    client,
    `sensor-list:${factoryId}:${debouncedSensorQuery}:${refreshTick}:${currentUser?.id ?? 'guest'}`,
    async () => {
      const [factory, sensors] = await Promise.all([
        getFactoryById(client, factoryId),
        getSensorsByFactory(client, factoryId, debouncedSensorQuery || undefined),
      ]);

      if (!factory) {
        return {
          status: 'not-found',
          message: `找不到工廠「${factoryId}」。`,
        };
      }

      return {
        status: 'ready',
        data: { factory, sensors },
      };
    },
  );

  const createSensor = useCallback(
    async (input: CreateSensorInput): Promise<void> => {
      if (!canManageSensors) {
        throw new Error(
          '只有此工廠的負責人可以新增感測器。',
        );
      }
      await createSensorApi(client, factoryId, input);
      setRefreshTick((tick) => tick + 1);
    },
    [canManageSensors, client, factoryId],
  );

  const updateSensor = useCallback(
    async (sensorId: string, input: UpdateSensorInput): Promise<void> => {
      if (!canManageSensors) {
        throw new Error('只有此工廠的負責人可以編輯感測器。');
      }
      await updateSensorApi(client, factoryId, sensorId, input);
      setRefreshTick((tick) => tick + 1);
    },
    [canManageSensors, client, factoryId],
  );

  const deleteSensor = useCallback(
    async (sensorId: string): Promise<void> => {
      if (!canManageSensors) {
        throw new Error('只有此工廠的負責人可以刪除感測器。');
      }
      await deleteSensorApi(client, factoryId, sensorId);
      setRefreshTick((tick) => tick + 1);
    },
    [canManageSensors, client, factoryId],
  );

  const filteredSensors = useMemo<readonly SensorDetails[]>(
    () => (queryState.status === 'ready' ? queryState.data.sensors : []),
    [queryState],
  );

  return {
    queryState,
    sensorIdQuery,
    setSensorIdQuery,
    filteredSensors,
    canManageSensors,
    createSensor,
    updateSensor,
    deleteSensor,
  };
}
