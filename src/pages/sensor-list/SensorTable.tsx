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
      <table className="data-table" aria-label="Sensors">
        <thead>
          <tr>
            <th scope="col">Sensor ID</th>
            <th scope="col">Manufacturer</th>
            <th scope="col">Model</th>
            <th scope="col">Measurement range</th>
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
