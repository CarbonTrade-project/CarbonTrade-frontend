import { toHashPath } from '../../controller/navigation';
import type { SensorDetails } from '../../model/types';

export interface SensorDetailPanelProps {
  readonly factoryId: string;
  readonly sensor: SensorDetails;
  readonly onOpenLog: () => void;
}

export function SensorDetailPanel({
  factoryId,
  sensor,
  onOpenLog,
}: SensorDetailPanelProps) {
  const logHref = toHashPath({
    page: 'sensor-log',
    factoryId,
    sensorId: sensor.id,
  });

  return (
    <div className="detail-section">
      <dl className="detail-grid" aria-label="Sensor details">
        <div className="detail-row">
          <dt className="meta-label">Sensor ID</dt>
          <dd className="detail-value numeric">{sensor.id}</dd>
        </div>
        <div className="detail-row">
          <dt className="meta-label">Manufacturer</dt>
          <dd className="detail-value">{sensor.manufacturer}</dd>
        </div>
        <div className="detail-row">
          <dt className="meta-label">Model</dt>
          <dd className="detail-value numeric">{sensor.model}</dd>
        </div>
        <div className="detail-row">
          <dt className="meta-label">Measurement range</dt>
          <dd className="detail-value numeric">{sensor.measurementRange}</dd>
        </div>
        <div className="detail-row">
          <dt className="meta-label">Notes</dt>
          <dd className="detail-value">{sensor.notes || '—'}</dd>
        </div>
      </dl>

      <div className="detail-actions">
        <a
          href={logHref}
          className="primary-link-button"
          onClick={(event) => {
            event.preventDefault();
            onOpenLog();
          }}
        >
          Open sensor log →
        </a>
      </div>
    </div>
  );
}
