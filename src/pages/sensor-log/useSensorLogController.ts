import { useAsyncQuery } from '../../controller/useAsyncQuery';
import { useQueryService } from '../../model/queryServiceContext';
import type {
  FactorySummary,
  QueryState,
  SensorDetails,
  SensorLogEntry,
} from '../../model/types';

export interface SensorLogPageData {
  readonly factory: FactorySummary;
  readonly sensor: SensorDetails;
  readonly entries: readonly SensorLogEntry[];
}

export function useSensorLogController(
  factoryId: string,
  sensorId: string,
): QueryState<SensorLogPageData> {
  const queryService = useQueryService();

  return useAsyncQuery<SensorLogPageData>(
    queryService,
    `sensor-log:${factoryId}:${sensorId}`,
    async () => {
      const [factory, sensor, entries] = await Promise.all([
        queryService.getFactoryById(factoryId),
        queryService.getSensorById(factoryId, sensorId),
        queryService.getSensorLog(factoryId, sensorId),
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
        data: { factory, sensor, entries },
      };
    },
  );
}
