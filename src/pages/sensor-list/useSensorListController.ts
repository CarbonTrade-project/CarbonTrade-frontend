import { useCallback, useMemo, useState } from 'react';
import { useApiClient } from '../../api/apiClientContext';
import { getFactoryById } from '../../api/endpoints/factory.api';
import {
  createSensor as createSensorApi,
  getSensorsByFactory,
} from '../../api/endpoints/sensor.api';
import { useAsyncQuery } from '../../controller/useAsyncQuery';
import { useAuth } from '../../model/authContextDef';
import { canManageFactoryAssets } from '../../model/authTypes';
import type {
  CreateSensorInput,
  FactorySummary,
  QueryState,
  SensorDetails,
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

  const setSensorIdQuery = (query: string) => {
    setFilterState({ factoryId, query });
  };

  const queryState = useAsyncQuery<SensorListPageData>(
    client,
    `sensor-list:${factoryId}:${refreshTick}:${currentUser?.id ?? 'guest'}`,
    async () => {
      const [factory, sensors] = await Promise.all([
        getFactoryById(client, factoryId),
        getSensorsByFactory(client, factoryId),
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

  const sensors = useMemo<readonly SensorDetails[]>(
    () => (queryState.status === 'ready' ? queryState.data.sensors : []),
    [queryState],
  );

  const filteredSensors = useMemo<readonly SensorDetails[]>(() => {
    const trimmed = sensorIdQuery.trim().toLowerCase();
    if (trimmed === '') {
      return sensors;
    }
    return sensors.filter((sensor) =>
      sensor.id.toLowerCase().includes(trimmed),
    );
  }, [sensors, sensorIdQuery]);

  return {
    queryState,
    sensorIdQuery,
    setSensorIdQuery,
    filteredSensors,
    canManageSensors,
    createSensor,
  };
}
