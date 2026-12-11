import { useCallback, useMemo, useState } from 'react';
import { useAsyncQuery } from '../../controller/useAsyncQuery';
import { useAuth } from '../../model/authContextDef';
import { canManageFactoryAssets } from '../../model/authTypes';
import { useQueryService } from '../../model/queryServiceContext';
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
  const queryService = useQueryService();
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
    queryService,
    `sensor-list:${factoryId}:${refreshTick}:${currentUser?.id ?? 'guest'}`,
    async () => {
      const [factory, sensors] = await Promise.all([
        queryService.getFactoryById(factoryId),
        queryService.getSensorsByFactory(factoryId),
      ]);

      if (!factory) {
        return {
          status: 'not-found',
          message: `Factory "${factoryId}" does not exist.`,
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
          'Only the Factory Owner of this factory can add sensors.',
        );
      }
      await queryService.createSensor(factoryId, input);
      setRefreshTick((tick) => tick + 1);
    },
    [canManageSensors, queryService, factoryId],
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
