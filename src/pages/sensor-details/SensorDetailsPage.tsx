import { useState } from 'react';
import {
  EmptyMessage,
  LoadingMessage,
  NotFoundMessage,
  ReadErrorMessage,
} from '../../components/QueryStateView';
import { toHashPath } from '../../controller/navigation';
import type { UpdateSensorInput } from '../../model/types';
import { EditSensorForm } from './EditSensorForm';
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
  const { queryState, canManageSensors, updateSensor, deleteSensor } =
    useSensorDetailsController(factoryId, sensorId);
  const [isEditing, setIsEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const sensorsHref = toHashPath({ page: 'sensor-list', factoryId });

  const backToSensorsLink = {
    label: 'Back to sensor list',
    href: sensorsHref,
    onClick: onBackToSensors,
  };

  async function handleSave(input: UpdateSensorInput) {
    await updateSensor(input);
    setIsEditing(false);
  }

  async function handleConfirmDelete() {
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteSensor();
      onBackToSensors();
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : 'Unable to delete sensor.',
      );
      setDeleting(false);
    }
  }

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

      <header className="page-header page-header-with-actions">
        <div>
          <p className="meta-label">
            Sensor details — {factory.name} ({factory.id})
          </p>
          <h1 id="sensor-details-heading" className="page-title numeric">
            {sensor.id}
          </h1>
        </div>

        {canManageSensors && !isEditing ? (
          <div className="inline-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={() => {
                setConfirmingDelete(false);
                setIsEditing(true);
              }}
            >
              Edit sensor
            </button>
            {confirmingDelete ? (
              <>
                <button
                  type="button"
                  className="danger-button"
                  disabled={deleting}
                  onClick={() => void handleConfirmDelete()}
                >
                  {deleting ? 'Deleting…' : 'Confirm delete'}
                </button>
                <button
                  type="button"
                  className="secondary-button"
                  disabled={deleting}
                  onClick={() => setConfirmingDelete(false)}
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                className="danger-button"
                onClick={() => setConfirmingDelete(true)}
              >
                Delete sensor
              </button>
            )}
          </div>
        ) : null}
      </header>

      {deleteError ? (
        <p className="inline-error" role="alert">
          {deleteError}
        </p>
      ) : null}

      {canManageSensors && isEditing ? (
        <EditSensorForm
          sensor={sensor}
          onSave={handleSave}
          onCancel={() => setIsEditing(false)}
        />
      ) : (
        <SensorDetailPanel
          factoryId={factory.id}
          sensor={sensor}
          onOpenLog={onOpenLog}
        />
      )}
    </section>
  );
}
