import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { SensorDetails } from '../../model/types';
import { useSensorLogDetailController } from './useSensorLogDetailController';

export interface SensorLogDetailModalProps {
  readonly factoryId: string;
  readonly sensorId: string;
  readonly logId: string;
  readonly sensor?: SensorDetails;
  readonly onClose: () => void;
}

export function SensorLogDetailModal({
  factoryId,
  sensorId,
  logId,
  sensor,
  onClose,
}: SensorLogDetailModalProps) {
  const { queryState } = useSensorLogDetailController(factoryId, sensorId, logId);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  const sensorLabel = sensor
    ? `感測器 ${sensor.id}｜${sensor.manufacturer_model}`
    : `感測器 ${sensorId}`;

  return createPortal(
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="modal-panel modal-panel-large"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sensor-log-popup-heading"
      >
        <header className="modal-header">
          <div>
            <p className="meta-label">{sensorLabel}</p>
            <h2 id="sensor-log-popup-heading" className="section-heading">
              日誌內容
            </h2>
          </div>
          <button
            type="button"
            className="secondary-button button-sm"
            aria-label="關閉彈出視窗"
            onClick={onClose}
          >
            關閉
          </button>
        </header>
        <div className="modal-content modal-content-log">
          {queryState.status === 'loading' && <p>正在載入日誌 {logId}…</p>}
          {queryState.status === 'not-found' && <p>{queryState.message}</p>}
          {queryState.status === 'error' && <p>{queryState.message}</p>}
          {queryState.status === 'empty' && <p>目前沒有日誌內容。</p>}
          {queryState.status === 'ready' && (
            <>
              <p><strong>日誌編號：</strong>{queryState.data.id}</p>
              <p><strong>時間戳：</strong>{queryState.data.timestamp}</p>
              <p className="log-popup-text"><strong>內容：</strong>{queryState.data.text}</p>
            </>
          )}
        </div>
      </section>
    </div>,
    document.body,
  );
}