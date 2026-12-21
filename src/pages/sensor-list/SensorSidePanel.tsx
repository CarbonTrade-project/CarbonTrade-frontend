import { useState } from 'react';
import type { SensorDetails, UpdateSensorInput } from '../../model/types';
import { EditSensorForm } from '../sensor-details/EditSensorForm';

export interface SensorSidePanelProps {
  readonly factoryId: string;
  readonly factoryName: string;
  readonly sensor: SensorDetails;
  readonly canManage: boolean;
  readonly isLogExpanded: boolean;
  readonly onToggleLog: () => void;
  readonly onUpdateSensor: (sensorId: string, input: UpdateSensorInput) => Promise<void>;
  readonly onDeleteSensor: (sensorId: string) => Promise<void>;
  readonly onClose: () => void;
}

export function SensorSidePanel({
  factoryId,
  factoryName,
  sensor,
  canManage,
  isLogExpanded,
  onToggleLog,
  onUpdateSensor,
  onDeleteSensor,
  onClose,
}: SensorSidePanelProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function handleDelete() {
    setDeleteError(null);
    setIsDeleting(true);
    try {
      await onDeleteSensor(sensor.id);
      onClose();
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : '刪除感測器失敗。');
      setIsDeleting(false);
    }
  }

  return (
    <aside className="sensor-side-panel" aria-label="感測器詳細資訊">
      <header className="side-panel-header">
        <div>
          <p className="meta-label">
            {factoryName}（{factoryId}）
          </p>
          <h2 className="section-heading numeric">{sensor.id}</h2>
        </div>
        <button
          type="button"
          className="secondary-button button-sm"
          aria-label="關閉感測器側邊欄"
          onClick={onClose}
        >
          關閉
        </button>
      </header>

      {deleteError ? (
        <p className="form-error" role="alert">
          {deleteError}
        </p>
      ) : null}

      {isEditing ? (
        <EditSensorForm
          sensor={sensor}
          onSave={async (input) => {
            await onUpdateSensor(sensor.id, input);
            setIsEditing(false);
          }}
          onCancel={() => setIsEditing(false)}
        />
      ) : (
        <>
          <dl className="detail-grid" aria-label="感測器資訊">
            <div className="detail-row">
              <dt className="meta-label">感測器編號</dt>
              <dd className="detail-value numeric">{sensor.id}</dd>
            </div>
            <div className="detail-row">
              <dt className="meta-label">廠牌型號</dt>
              <dd className="detail-value">{sensor.manufacturer_model}</dd>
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

          <div className="side-panel-actions">
            <button
              type="button"
              className="primary-button"
              onClick={onToggleLog}
            >
              {isLogExpanded ? '收合日誌' : '展開日誌'}
            </button>

            {canManage ? (
              <>
                <button
                  type="button"
                  className="secondary-button button-sm"
                  onClick={() => setIsEditing(true)}
                >
                  編輯
                </button>
                <button
                  type="button"
                  className="danger-button button-sm"
                  onClick={() => void handleDelete()}
                  disabled={isDeleting}
                >
                  {isDeleting ? '刪除中…' : '刪除'}
                </button>
              </>
            ) : null}
          </div>
        </>
      )}
    </aside>
  );
}
