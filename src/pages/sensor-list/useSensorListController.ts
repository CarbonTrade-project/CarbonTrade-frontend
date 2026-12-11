import { useMemo, useState } from 'react';
import { useAsyncQuery } from '../../controller/useAsyncQuery';
import { useQueryService } from '../../model/queryServiceContext';
import type { FactorySummary, QueryState, SensorDetails } from '../../model/types';

export interface SensorListPageData {
  readonly factory: FactorySummary;
  readonly sensors: readonly SensorDetails[];
}

export interface SensorListControllerResult {
  readonly queryState: QueryState<SensorListPageData>;
  readonly sensorIdQuery: string;
  readonly setSensorIdQuery: (query: string) => void;
  readonly filteredSensors: readonly SensorDetails[];
}

export function useSensorListController(
  factoryId: string,
): SensorListControllerResult {
  const queryService = useQueryService();
  const [filterState, setFilterState] = useState<{
    readonly factoryId: string;
    readonly query: string;
  }>({
    factoryId,
    query: '',
  });

  // Automatically clears the sensor ID filter when factoryId changes.
  const sensorIdQuery =
    filterState.factoryId === factoryId ? filterState.query : '';

  const setSensorIdQuery = (query: string) => {
    setFilterState({ factoryId, query });
  };

  const queryState = useAsyncQuery<SensorListPageData>(
    queryService,
    `sensor-list:${factoryId}`,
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
  };
}
