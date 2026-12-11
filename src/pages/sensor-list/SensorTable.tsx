import { toHashPath } from '../../controller/navigation';
import type { SensorDetails } from '../../model/types';

export interface SensorTableProps {
  readonly factoryId: string;
  readonly sensors: readonly SensorDetails[];
  readonly onOpenSensor: (sensorId: string) => void;
}

export function SensorTable({
  factoryId,
  sensors,
  onOpenSensor,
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
            const href = toHashPath({
              page: 'sensor-details',
              factoryId,
              sensorId: sensor.id,
            });
            return (
              <tr key={sensor.id} data-testid={`sensor-row-${sensor.id}`}>
                <td className="numeric">
                  <a
                    href={href}
                    className="table-link"
                    onClick={(event) => {
                      event.preventDefault();
                      onOpenSensor(sensor.id);
                    }}
                  >
                    {sensor.id}
                  </a>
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
