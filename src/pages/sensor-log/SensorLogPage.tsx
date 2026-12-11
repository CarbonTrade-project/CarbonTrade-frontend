import { useState, type FormEvent } from 'react';
import {
  EmptyMessage,
  LoadingMessage,
  NotFoundMessage,
  ReadErrorMessage,
} from '../../components/QueryStateView';
import { toHashPath } from '../../controller/navigation';
import { AnomalyPanel } from './AnomalyPanel';
import { SensorLogTable } from './SensorLogTable';
import { useSensorLogController } from './useSensorLogController';

export interface SensorLogPageProps {
  readonly factoryId: string;
  readonly sensorId: string;
  readonly onBackToSensorDetails: () => void;
  readonly onBackToSensors: () => void;
  readonly onBackToFactories: () => void;
}

function defaultTimestamp(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}

export function SensorLogPage({
  factoryId,
  sensorId,
  onBackToSensorDetails,
  onBackToSensors,
  onBackToFactories,
}: SensorLogPageProps) {
  const {
    queryState,
    canOperateLogs,
    currentUserId,
    currentUserName,
    createLog,
    updateLog,
    createAnomaly,
    updateAnomaly,
    confirmAnomalyResolution,
  } = useSensorLogController(factoryId, sensorId);

  const [newTimestamp, setNewTimestamp] = useState(defaultTimestamp);
  const [newLogText, setNewLogText] = useState('');
  const [logError, setLogError] = useState<string | null>(null);
  const [submittingLog, setSubmittingLog] = useState(false);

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

  async function handleAddLog(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTimestamp = newTimestamp.trim();
    const trimmedText = newLogText.trim();
    if (!trimmedTimestamp) {
      setLogError('Log timestamp is required.');
      return;
    }
    if (!trimmedText) {
      setLogError('Log text is required.');
      return;
    }

    setSubmittingLog(true);
    setLogError(null);
    try {
      await createLog({
        timestamp: trimmedTimestamp,
        text: trimmedText,
      });
      setNewLogText('');
      setNewTimestamp(defaultTimestamp());
    } catch (err) {
      setLogError(
        err instanceof Error ? err.message : 'Unable to add sensor log entry.',
      );
    } finally {
      setSubmittingLog(false);
    }
  }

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

  const { factory, sensor, entries, anomalies, employees } = queryState.data;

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

      {canOperateLogs ? (
        <form
          className="inline-form-panel"
          onSubmit={handleAddLog}
          aria-label="Add sensor log entry"
        >
          <h2 className="form-panel-title">Add log entry</h2>
          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="log-timestamp-input" className="field-label">
                Timestamp
              </label>
              <input
                id="log-timestamp-input"
                type="text"
                className="text-input numeric"
                value={newTimestamp}
                onChange={(e) => setNewTimestamp(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="log-text-input" className="field-label">
                Log entry
              </label>
              <input
                id="log-text-input"
                type="text"
                className="text-input"
                placeholder="Enter inspection or telemetry observation"
                value={newLogText}
                onChange={(e) => setNewLogText(e.target.value)}
              />
            </div>
          </div>
          {logError ? (
            <p className="inline-error" role="alert">
              {logError}
            </p>
          ) : null}
          <div className="form-actions">
            <button
              type="submit"
              className="primary-button"
              disabled={submittingLog}
            >
              {submittingLog ? 'Saving…' : 'Add log entry'}
            </button>
          </div>
        </form>
      ) : null}

      {entries.length === 0 ? (
        <EmptyMessage
          title="Sensor log is empty"
          description={`No log entries have been recorded for sensor ${sensor.id}.`}
        />
      ) : (
        <SensorLogTable
          entries={entries}
          canEdit={canOperateLogs}
          onUpdateLog={updateLog}
        />
      )}

      <AnomalyPanel
        anomalies={anomalies}
        logEntries={entries}
        employees={employees}
        currentUserId={currentUserId}
        currentUserName={currentUserName}
        canOperate={canOperateLogs}
        onCreateAnomaly={createAnomaly}
        onUpdateAnomaly={updateAnomaly}
        onConfirmResolution={confirmAnomalyResolution}
      />
    </section>
  );
}
