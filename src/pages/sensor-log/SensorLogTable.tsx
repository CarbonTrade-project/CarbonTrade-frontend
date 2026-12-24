import { useState } from 'react';
import type { SensorLogEntry } from '../../model/types';
import { Pagination } from '../../components/Pagination';

export interface SensorLogTableProps {
  readonly entries: readonly SensorLogEntry[];
  readonly onSelectEntry: (entry: SensorLogEntry) => void;
}

export function SensorLogTable({
  entries,
  onSelectEntry,
}: SensorLogTableProps) {
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const currentPage = Math.min(page, Math.max(1, Math.ceil(entries.length / pageSize)));

  return (
    <div className="sensor-log-table">
      <div className="table-wrap">
        <table className="data-table" aria-label="感測器日誌">
          <thead>
            <tr>
              <th scope="col" className="col-id">日誌編號</th>
              <th scope="col" className="col-timestamp">時間戳</th>
              <th scope="col">日誌內容</th>
            </tr>
          </thead>
          <tbody>
            {entries
              .slice((currentPage - 1) * pageSize, currentPage * pageSize)
              .map((entry) => (
                <tr key={entry.id} data-testid={`sensor-log-row-${entry.id}`}>
                  <td className="numeric col-id">{entry.id}</td>
                  <td className="numeric col-timestamp">{entry.timestamp}</td>
                  <td>
                    <button
                      type="button"
                      className="inline-link-button"
                      onClick={() => onSelectEntry(entry)}
                    >
                      查看日誌內容
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      <Pagination
        currentPage={currentPage}
        pageSize={pageSize}
        totalItems={entries.length}
        onPageChange={setPage}
      />
    </div>
  );
}