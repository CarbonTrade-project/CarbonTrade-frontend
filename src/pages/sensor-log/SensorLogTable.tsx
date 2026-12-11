import type { SensorLogEntry } from '../../model/types';

export interface SensorLogTableProps {
  readonly entries: readonly SensorLogEntry[];
}

export function SensorLogTable({ entries }: SensorLogTableProps) {
  return (
    <div className="table-wrap">
      <table className="data-table" aria-label="Sensor log entries">
        <thead>
          <tr>
            <th scope="col" className="col-timestamp">
              Time
            </th>
            <th scope="col">Log entry</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr key={entry.id} data-testid={`sensor-log-row-${entry.id}`}>
              <td className="numeric col-timestamp">{entry.timestamp}</td>
              <td>{entry.text}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
