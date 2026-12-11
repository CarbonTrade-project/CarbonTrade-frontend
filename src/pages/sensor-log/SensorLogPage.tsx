import {
  EmptyMessage,
  LoadingMessage,
  NotFoundMessage,
  ReadErrorMessage,
} from '../../components/QueryStateView';
import { toHashPath } from '../../controller/navigation';
import { SensorLogTable } from './SensorLogTable';
import { useSensorLogController } from './useSensorLogController';

export interface SensorLogPageProps {
  readonly factoryId: string;
  readonly sensorId: string;
  readonly onBackToSensorDetails: () => void;
  readonly onBackToSensors: () => void;
  readonly onBackToFactories: () => void;
}

export function SensorLogPage({
  factoryId,
  sensorId,
  onBackToSensorDetails,
  onBackToSensors,
  onBackToFactories,
}: SensorLogPageProps) {
  const queryState = useSensorLogController(factoryId, sensorId);
  const detailsHref = toHashPath({
    page: 'sensor-details',
    factoryId,
    sensorId,
  });
  const sensorsHref = toHashPath({ page: 'sensor-list', factoryId });

  const backToDetailsLink = {
    label: 'Back to sensor details',
    href: detailsHref,
    onClick: onBackToSensorDetails,
  };

  if (queryState.status === 'loading') {
    return (
      <section className="page-section">
        <LoadingMessage label="Loading sensor log…" />
      </section>
    );
  }

  if (queryState.status === 'error') {
    return (
      <section className="page-section">
        <ReadErrorMessage
          message={queryState.message}
          backLink={backToDetailsLink}
        />
      </section>
    );
  }

  if (queryState.status === 'not-found') {
    const isMissingFactory = queryState.message.startsWith('Factory ');
    return (
      <section className="page-section">
        <NotFoundMessage
          message={queryState.message}
          backLink={
            isMissingFactory
              ? {
                  label: 'Back to factory list',
                  href: '#/',
                  onClick: onBackToFactories,
                }
              : {
                  label: 'Back to sensor list',
                  href: sensorsHref,
                  onClick: onBackToSensors,
                }
          }
        />
      </section>
    );
  }

  if (queryState.status === 'empty') {
    return (
      <section className="page-section">
        <EmptyMessage title="This sensor log is empty." />
      </section>
    );
  }

  const { factory, sensor, entries } = queryState.data;

  return (
    <section className="page-section" aria-labelledby="sensor-log-heading">
      <div className="breadcrumb-row">
        <a
          href={detailsHref}
          className="back-link"
          onClick={(event) => {
            event.preventDefault();
            onBackToSensorDetails();
          }}
        >
          ← Back to sensor {sensor.id} details
        </a>
      </div>

      <header className="page-header">
        <p className="meta-label">
          Sensor log — {factory.name} ({factory.id}) / {sensor.manufacturer}{' '}
          {sensor.model}
        </p>
        <h1 id="sensor-log-heading" className="page-title numeric">
          {sensor.id} Log
        </h1>
      </header>

      {entries.length === 0 ? (
        <EmptyMessage
          title="Sensor log is empty"
          description={`No log entries have been recorded for sensor ${sensor.id}.`}
        />
      ) : (
        <SensorLogTable entries={entries} />
      )}
    </section>
  );
}
