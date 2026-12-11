import { Link } from 'react-router-dom';
import type { SensorDetails } from '../../model/types';

export interface SensorTableProps {
  readonly factoryId: string;
  readonly sensors: readonly SensorDetails[];
}

export function SensorTable({
  factoryId,
  sensors,
}: SensorTableProps) {
  return (
    <div className="table-wrap">
      <table className="data-table" aria-label="感測器列表">
        <thead>
          <tr>
            <th scope="col">感測器編號</th>
            <th scope="col">廠牌</th>
            <th scope="col">型號</th>
            <th scope="col">資料範圍</th>
          </tr>
        </thead>
        <tbody>
          {sensors.map((sensor) => {
            const href = `/factories/${encodeURIComponent(factoryId)}/sensors/${encodeURIComponent(sensor.id)}`;
            return (
              <tr key={sensor.id} data-testid={`sensor-row-${sensor.id}`}>
                <td className="numeric">
                  <Link to={href} className="table-link">
                    {sensor.id}
                  </Link>
                </td>
                <td>{sensor.manufacturer}</td>
                <td className="numeric">{sensor.model}</td>
                <td className="numeric">{sensor.measurementRange}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
