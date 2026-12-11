import { Link } from 'react-router-dom';
import type { SensorDetails } from '../../model/types';

export interface SensorDetailPanelProps {
  readonly factoryId: string;
  readonly sensor: SensorDetails;
}

export function SensorDetailPanel({
  factoryId,
  sensor,
}: SensorDetailPanelProps) {
  const logHref = `/factories/${encodeURIComponent(factoryId)}/sensors/${encodeURIComponent(sensor.id)}/log`;

  return (
    <div className="detail-section">
      <dl className="detail-grid" aria-label="感測器資訊">
        <div className="detail-row">
          <dt className="meta-label">感測器編號</dt>
          <dd className="detail-value numeric">{sensor.id}</dd>
        </div>
        <div className="detail-row">
          <dt className="meta-label">廠牌</dt>
          <dd className="detail-value">{sensor.manufacturer}</dd>
        </div>
        <div className="detail-row">
          <dt className="meta-label">型號</dt>
          <dd className="detail-value numeric">{sensor.model}</dd>
        </div>
        <div className="detail-row">
          <dt className="meta-label">資料範圍</dt>
          <dd className="detail-value numeric">{sensor.measurementRange}</dd>
        </div>
        <div className="detail-row">
          <dt className="meta-label">備註</dt>
          <dd className="detail-value">{sensor.notes || '—'}</dd>
        </div>
      </dl>

      <div className="detail-actions">
        <Link to={logHref} className="primary-link-button">
          查看感測器日誌 →
        </Link>
      </div>
    </div>
  );
}
