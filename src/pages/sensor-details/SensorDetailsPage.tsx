import {
  EmptyMessage,
  LoadingMessage,
  NotFoundMessage,
  ReadErrorMessage,
} from '../../components/QueryStateView';
import { toHashPath } from '../../controller/navigation';
import { SensorDetailPanel } from './SensorDetailPanel';
import { useSensorDetailsController } from './useSensorDetailsController';

export interface SensorDetailsPageProps {
  readonly factoryId: string;
  readonly sensorId: string;
  readonly onBackToSensors: () => void;
  readonly onBackToFactories: () => void;
  readonly onOpenLog: () => void;
}

export function SensorDetailsPage({
  factoryId,
  sensorId,
  onBackToSensors,
  onBackToFactories,
  onOpenLog,
}: SensorDetailsPageProps) {
  const queryState = useSensorDetailsController(factoryId, sensorId);
  const sensorsHref = toHashPath({ page: 'sensor-list', factoryId });

  const backToSensorsLink = {
    label: 'Back to sensor list',
    href: sensorsHref,
    onClick: onBackToSensors,
  };

  if (queryState.status === 'loading') {
    return (
      <section className="page-section">
        <LoadingMessage label="Loading sensor details…" />
      </section>
    );
  }

  if (queryState.status === 'error') {
    return (
      <section className="page-section">
        <ReadErrorMessage
          message={queryState.message}
          backLink={backToSensorsLink}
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
              : backToSensorsLink
          }
        />
      </section>
    );
  }

  if (queryState.status === 'empty') {
    return (
      <section className="page-section">
        <EmptyMessage title="No sensor details available." />
      </section>
    );
  }

  const { factory, sensor } = queryState.data;

  return (
    <section className="page-section" aria-labelledby="sensor-details-heading">
      <div className="breadcrumb-row">
        <a
          href={sensorsHref}
          className="back-link"
          onClick={(event) => {
            event.preventDefault();
            onBackToSensors();
          }}
        >
          ← Back to {factory.name} sensors
        </a>
      </div>

      <header className="page-header">
        <p className="meta-label">
          Sensor details — {factory.name} ({factory.id})
        </p>
        <h1 id="sensor-details-heading" className="page-title numeric">
          {sensor.id}
        </h1>
      </header>

      <SensorDetailPanel
        factoryId={factory.id}
        sensor={sensor}
        onOpenLog={onOpenLog}
      />
    </section>
  );
}
