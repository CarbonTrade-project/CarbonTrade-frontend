import { useEffect, useState } from 'react';
import type { SensorDetails, SensorLogEntry } from '../../model/types';
import { Pagination } from '../../components/Pagination';

export interface SensorLogTableProps {
  readonly entries: readonly SensorLogEntry[];
  readonly sensor: SensorDetails;
  readonly openLogId?: string;
}

export function SensorLogTable({
  entries,
  sensor,
  openLogId,
}: SensorLogTableProps) {
  const [page, setPage] = useState(1);
  const [manualEntry, setManualEntry] = useState<SensorLogEntry | null>(null);
  const [dismissedOpenLogId, setDismissedOpenLogId] = useState<string | null>(null);
  const pageSize = 20;
  const currentPage = Math.min(page, Math.max(1, Math.ceil(entries.length / pageSize)));

  const initialOpenEntry =
    openLogId && dismissedOpenLogId !== openLogId
      ? entries.find((entry) => entry.id === openLogId) ?? null
      : null;
  const activeEntry = manualEntry ?? initialOpenEntry;

  const closeModal = () => {
    setManualEntry(null);
    if (openLogId) {
      setDismissedOpenLogId(openLogId);
    }
  };

  useEffect(() => {
    if (!activeEntry) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setManualEntry(null);
        if (openLogId) {
          setDismissedOpenLogId(openLogId);
        }
      }
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [activeEntry, openLogId]);

  return (
    <div className="sensor-log-table">
      <div className="table-wrap">
        <table className="data-table" aria-label="感測器日誌">
        <thead>
          <tr>
            <th scope="col" className="col-id">
              日誌編號
            </th>
            <th scope="col" className="col-timestamp">
              時間戳
            </th>
            <th scope="col">日誌內容</th>
          </tr>
        </thead>
        <tbody>
          {entries
            .slice((currentPage - 1) * pageSize, currentPage * pageSize)
            .map((entry) => {
              return (
                <tr key={entry.id} data-testid={`sensor-log-row-${entry.id}`}>
                  <td className="numeric col-id">{entry.id}</td>
                  <td className="numeric col-timestamp">{entry.timestamp}</td>
                  <td>
                    <button
                      type="button"
                      className="inline-link-button"
                      onClick={() => setManualEntry(entry)}
                    >
                      查看日誌內容
                    </button>
                  </td>
                </tr>
              );
            })}
        </tbody>
        </table>
      </div>
      <Pagination currentPage={currentPage} pageSize={pageSize} totalItems={entries.length} onPageChange={setPage} />
      {activeEntry ? (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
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
                <p className="meta-label">感測器 {sensor.id}｜{sensor.manufacturer_model}</p>
                <h2 id="sensor-log-popup-heading" className="section-heading">
                  日誌內容
                </h2>
              </div>
              <button
                type="button"
                className="secondary-button button-sm"
                aria-label="關閉彈出視窗"
                onClick={closeModal}
              >
                關閉
              </button>
            </header>
            <div className="modal-content modal-content-log">
              <p><strong>日誌編號：</strong>{activeEntry.id}</p>
              <p><strong>時間戳：</strong>{activeEntry.timestamp}</p>
              <p className="log-popup-text"><strong>內容：</strong>{activeEntry.text}</p>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
