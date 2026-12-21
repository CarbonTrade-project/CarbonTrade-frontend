import { useApiClient } from '../../api/apiClientContext';
import { getFactoryById } from '../../api/endpoints/factory.api';
import { getSensorById, getSensorLog } from '../../api/endpoints/sensor.api';
import { useAsyncQuery } from '../../controller/useAsyncQuery';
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
): { readonly queryState: QueryState<SensorLogPageData> } {
  const client = useApiClient();
  const queryState = useAsyncQuery<SensorLogPageData>(
    client,
    `sensor-log:${factoryId}:${sensorId}`,
    async () => {
      const [factory, sensor, entries] = await Promise.all([
        getFactoryById(client, factoryId),
        getSensorById(client, factoryId, sensorId),
        getSensorLog(client, factoryId, sensorId),
      ]);

      if (!factory) {
        return { status: 'not-found', message: `找不到工廠「${factoryId}」。` };
      }
      if (!sensor) {
        return {
          status: 'not-found',
          message: `${factory.name} 找不到感測器「${sensorId}」。`,
        };
      }
      return { status: 'ready', data: { factory, sensor, entries } };
    },
  );

  return { queryState };
}
