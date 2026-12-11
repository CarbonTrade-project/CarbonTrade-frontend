import { useAsyncQuery } from '../../controller/useAsyncQuery';
import { useQueryService } from '../../model/queryServiceContext';
import type { FactorySummary, QueryState, SensorDetails } from '../../model/types';

export interface SensorDetailsPageData {
  readonly factory: FactorySummary;
  readonly sensor: SensorDetails;
}

export function useSensorDetailsController(
  factoryId: string,
  sensorId: string,
): QueryState<SensorDetailsPageData> {
  const queryService = useQueryService();

  return useAsyncQuery<SensorDetailsPageData>(
    queryService,
    `sensor-details:${factoryId}:${sensorId}`,
    async () => {
      const [factory, sensor] = await Promise.all([
        queryService.getFactoryById(factoryId),
        queryService.getSensorById(factoryId, sensorId),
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
        data: { factory, sensor },
      };
    },
  );
}
