import type { SensorDetails } from '../../model/types';

export interface SensorTableProps {
  readonly sensors: readonly SensorDetails[];
  readonly selectedSensorId?: string | null;
  readonly onSelectSensor: (sensor: SensorDetails) => void;
}

export function SensorTable({
  sensors,
  selectedSensorId,
  onSelectSensor,
}: SensorTableProps) {
  return (
    <div className="table-wrap">
      <table className="data-table" aria-label="感測器列表">
        <thead>
          <tr>
            <th scope="col">感測器編號</th>
            <th scope="col">廠牌型號</th>
            <th scope="col">資料範圍</th>
          </tr>
        </thead>
        <tbody>
          {sensors.map((sensor) => (
            <tr
              key={sensor.id}
              data-testid={`sensor-row-${sensor.id}`}
              className={selectedSensorId === sensor.id ? 'is-selected-row' : undefined}
            >
              <td className="numeric">
                <button
                  type="button"
                  className="inline-link-button"
                  onClick={() => onSelectSensor(sensor)}
                >
                  {sensor.id}
                </button>
              </td>
              <td>{sensor.manufacturer_model}</td>
              <td className="numeric">{sensor.measurementRange}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
