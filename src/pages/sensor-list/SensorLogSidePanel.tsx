import { useApiClient } from '../../api/apiClientContext';
import { getSensorLog } from '../../api/endpoints/sensor.api';
import {
  EmptyMessage,
  LoadingMessage,
  ReadErrorMessage,
} from '../../components/QueryStateView';
import { useAsyncQuery } from '../../controller/useAsyncQuery';
import type { SensorDetails, SensorLogEntry } from '../../model/types';
import { SensorLogTable } from '../sensor-log/SensorLogTable';

export interface SensorLogSidePanelProps {
  readonly factoryId: string;
  readonly sensor: SensorDetails;
  readonly openLogId?: string;
  readonly onCollapse: () => void;
}

export function SensorLogSidePanel({
  factoryId,
  sensor,
  openLogId,
  onCollapse,
}: SensorLogSidePanelProps) {
  const client = useApiClient();
  const queryState = useAsyncQuery<readonly SensorLogEntry[]>(
    client,
    `sensor-log-side:${factoryId}:${sensor.id}`,
    async () => {
      const entries = await getSensorLog(client, factoryId, sensor.id);
      return { status: 'ready', data: entries };
    },
  );

  return (
    <section className="sensor-log-pane" aria-label="感測器日誌">
      <header className="side-panel-header">
        <div>
          <p className="meta-label">感測器日誌</p>
          <h2 className="section-heading numeric">{sensor.id} 日誌</h2>
        </div>
        <button
          type="button"
          className="secondary-button button-sm"
          onClick={onCollapse}
        >
          收合日誌
        </button>
      </header>

      {queryState.status === 'loading' ? (
        <LoadingMessage label="正在載入感測器日誌…" />
      ) : null}

      {queryState.status === 'error' ? (
        <ReadErrorMessage message={queryState.message} />
      ) : null}

      {queryState.status === 'ready' ? (
        queryState.data.length === 0 ? (
          <EmptyMessage
            title="目前沒有日誌紀錄"
            description={`感測器 ${sensor.id} 尚無日誌紀錄。`}
          />
        ) : (
          <SensorLogTable
            entries={queryState.data}
            sensor={sensor}
            openLogId={openLogId}
          />
        )
      ) : null}
    </section>
  );
}
