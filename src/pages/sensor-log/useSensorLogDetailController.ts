import { useApiClient } from '../../api/apiClientContext';
import { getSensorLog } from '../../api/endpoints/sensor.api';
import { useAsyncQuery } from '../../controller/useAsyncQuery';
import type { QueryState, SensorLogEntry } from '../../model/types';

export function useSensorLogDetailController(
  factoryId: string,
  sensorId: string,
  logId: string,
): { readonly queryState: QueryState<SensorLogEntry> } {
  const client = useApiClient();
  const queryState = useAsyncQuery<SensorLogEntry>(
    client,
    `sensor-log-detail:${factoryId}:${sensorId}:${logId}`,
    async () => {
      const entries = await getSensorLog(client, factoryId, sensorId);
      const entry = entries.find((item) => item.id === logId) ?? null;
      if (!entry) {
        return {
          status: 'not-found',
          message: `找不到日誌編號「${logId}」。`,
        };
      }
      return { status: 'ready', data: entry };
    },
  );

  return { queryState };
}