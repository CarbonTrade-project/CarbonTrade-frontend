import { useState, type FormEvent } from 'react';
import type {
  AnomalyRecord,
  AnomalyResolutionStatus,
  CreateAnomalyInput,
  EmployeeRecord,
  SensorLogEntry,
  UpdateAnomalyInput,
} from '../../model/types';

export interface AnomalyPanelProps {
  readonly anomalies: readonly AnomalyRecord[];
  readonly logEntries: readonly SensorLogEntry[];
  readonly employees: readonly EmployeeRecord[];
  readonly currentUserId: string | null;
  readonly currentUserName: string | null;
  readonly canOperate: boolean;
  readonly onCreateAnomaly: (input: CreateAnomalyInput) => Promise<void>;
  readonly onUpdateAnomaly: (
    anomalyId: string,
    input: UpdateAnomalyInput,
  ) => Promise<void>;
  readonly onConfirmResolution: (
    anomaly: AnomalyRecord,
    resolutionStatus: AnomalyResolutionStatus,
  ) => Promise<void>;
}

const STATUS_LABELS: Record<AnomalyResolutionStatus, string> = {
  unresolved: 'Unresolved',
  'in-progress': 'In progress',
  resolved: 'Resolved',
};

export function AnomalyPanel({
  anomalies,
  logEntries,
  employees,
  currentUserId,
  currentUserName,
  canOperate,
  onCreateAnomaly,
  onUpdateAnomaly,
  onConfirmResolution,
}: AnomalyPanelProps) {
  const [newType, setNewType] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [selectedLogIds, setSelectedLogIds] = useState<string[]>([]);
  const [createError, setCreateError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editType, setEditType] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyAnomalyId, setBusyAnomalyId] = useState<string | null>(null);

  function formatHandler(employeeId: string): string {
    const matched = employees.find((emp) => emp.id === employeeId);
    if (matched) {
      return `${matched.name} (${matched.id})`;
    }
    if (currentUserId && employeeId === currentUserId && currentUserName) {
      return `${currentUserName} (${employeeId})`;
    }
    return employeeId;
  }

  function toggleLogSelection(logId: string) {
    setSelectedLogIds((prev) =>
      prev.includes(logId)
        ? prev.filter((id) => id !== logId)
        : [...prev, logId],
    );
  }

  async function handleCreateSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedType = newType.trim();
    const trimmedDescription = newDescription.trim();
    if (!trimmedType) {
      setCreateError('Anomaly type is required.');
      return;
    }
    if (!trimmedDescription) {
      setCreateError('Anomaly description is required.');
      return;
    }

    setCreating(true);
    setCreateError(null);
    try {
      await onCreateAnomaly({
        type: trimmedType,
        description: trimmedDescription,
        logIds: selectedLogIds,
      });
      setNewType('');
      setNewDescription('');
      setSelectedLogIds([]);
    } catch (err) {
      setCreateError(
        err instanceof Error ? err.message : 'Unable to create anomaly.',
      );
    } finally {
      setCreating(false);
    }
  }

  async function handleStatusChange(
    anomaly: AnomalyRecord,
    nextStatus: AnomalyResolutionStatus,
  ) {
    setBusyAnomalyId(anomaly.id);
    setActionError(null);
    try {
      await onConfirmResolution(anomaly, nextStatus);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Unable to update anomaly resolution status.',
      );
    } finally {
      setBusyAnomalyId(null);
    }
  }

  function startEdit(anomaly: AnomalyRecord) {
    setEditingId(anomaly.id);
    setEditType(anomaly.type);
    setEditDescription(anomaly.description);
    setActionError(null);
  }

  async function saveEdit(anomalyId: string) {
    const trimmedType = editType.trim();
    const trimmedDescription = editDescription.trim();
    if (!trimmedType || !trimmedDescription) {
      setActionError('Anomaly type and description are required.');
      return;
    }

    setBusyAnomalyId(anomalyId);
    setActionError(null);
    try {
      await onUpdateAnomaly(anomalyId, {
        type: trimmedType,
        description: trimmedDescription,
      });
      setEditingId(null);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to update anomaly.',
      );
    } finally {
      setBusyAnomalyId(null);
    }
  }

  return (
    <section className="anomaly-section" aria-labelledby="anomaly-heading">
      <div className="section-subheader">
        <h2 id="anomaly-heading" className="section-title">
          Anomalies Discovered from Logs
        </h2>
        <p className="meta-label">
          {anomalies.length} {anomalies.length === 1 ? 'record' : 'records'}
        </p>
      </div>

      {actionError ? (
        <p className="inline-error" role="alert">
          {actionError}
        </p>
      ) : null}

      {anomalies.length === 0 ? (
        <p className="state-description">
          No anomalies have been recorded for this sensor.
        </p>
      ) : (
        <div className="table-wrap">
          <table className="data-table" aria-label="Sensor anomalies">
            <thead>
              <tr>
                <th scope="col" className="col-id">
                  ID
                </th>
                <th scope="col">Type &amp; description</th>
                <th scope="col">Linked logs</th>
                <th scope="col">Status</th>
                <th scope="col">Handling staff</th>
                {canOperate ? (
                  <th scope="col" className="col-actions">
                    Resolution &amp; edit
                  </th>
                ) : null}
              </tr>
            </thead>
            <tbody>
              {anomalies.map((anomaly) => {
                const isEditing = canOperate && editingId === anomaly.id;
                const isBusy = busyAnomalyId === anomaly.id;
                return (
                  <tr
                    key={anomaly.id}
                    data-testid={`anomaly-row-${anomaly.id}`}
                    className={isEditing ? 'inline-edit-row' : undefined}
                  >
                    <td className="numeric col-id">{anomaly.id}</td>
                    <td>
                      {isEditing ? (
                        <div className="inline-edit-stack">
                          <input
                            type="text"
                            className="text-input inline-input"
                            aria-label={`Edit type for ${anomaly.id}`}
                            value={editType}
                            onChange={(e) => setEditType(e.target.value)}
                          />
                          <input
                            type="text"
                            className="text-input inline-input"
                            aria-label={`Edit description for ${anomaly.id}`}
                            value={editDescription}
                            onChange={(e) => setEditDescription(e.target.value)}
                          />
                        </div>
                      ) : (
                        <>
                          <div className="anomaly-type">{anomaly.type}</div>
                          <div className="anomaly-description">
                            {anomaly.description}
                          </div>
                        </>
                      )}
                    </td>
                    <td className="numeric">
                      {anomaly.logIds.length > 0
                        ? anomaly.logIds.join(', ')
                        : '—'}
                    </td>
                    <td>
                      <span
                        className={`status-badge status-anomaly-${anomaly.resolutionStatus}`}
                      >
                        {STATUS_LABELS[anomaly.resolutionStatus]}
                      </span>
                    </td>
                    <td>
                      {anomaly.handlerEmployeeIds.length > 0
                        ? anomaly.handlerEmployeeIds
                            .map(formatHandler)
                            .join(', ')
                        : 'Unassigned'}
                    </td>
                    {canOperate ? (
                      <td className="col-actions">
                        {isEditing ? (
                          <div className="inline-actions">
                            <button
                              type="button"
                              className="primary-button button-sm"
                              disabled={isBusy}
                              onClick={() => void saveEdit(anomaly.id)}
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              className="secondary-button button-sm"
                              disabled={isBusy}
                              onClick={() => setEditingId(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="inline-actions">
                            <select
                              className="select-input select-sm"
                              aria-label={`Resolution status for ${anomaly.id}`}
                              value={anomaly.resolutionStatus}
                              disabled={isBusy}
                              onChange={(e) =>
                                void handleStatusChange(
                                  anomaly,
                                  e.target.value as AnomalyResolutionStatus,
                                )
                              }
                            >
                              <option value="unresolved">Unresolved</option>
                              <option value="in-progress">In progress</option>
                              <option value="resolved">Resolved</option>
                            </select>
                            {anomaly.resolutionStatus !== 'resolved' ? (
                              <button
                                type="button"
                                className="primary-button button-sm"
                                disabled={isBusy}
                                onClick={() =>
                                  void handleStatusChange(anomaly, 'resolved')
                                }
                              >
                                Confirm resolved
                              </button>
                            ) : null}
                            <button
                              type="button"
                              className="secondary-button button-sm"
                              disabled={isBusy}
                              onClick={() => startEdit(anomaly)}
                            >
                              Edit
                            </button>
                          </div>
                        )}
                      </td>
                    ) : null}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {canOperate ? (
        <form
          className="inline-form-panel"
          onSubmit={handleCreateSubmit}
          aria-label="Report new anomaly"
        >
          <h3 className="form-panel-title">Report new anomaly</h3>
          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="anomaly-type-input" className="field-label">
                Anomaly type
              </label>
              <input
                id="anomaly-type-input"
                type="text"
                className="text-input"
                placeholder="e.g. CO2 Exhaust Spike"
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="anomaly-desc-input" className="field-label">
                Description
              </label>
              <input
                id="anomaly-desc-input"
                type="text"
                className="text-input"
                placeholder="Describe the anomaly observed in the logs"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
              />
            </div>
          </div>

          {logEntries.length > 0 ? (
            <fieldset className="checkbox-fieldset">
              <legend className="field-label">Linked log entries</legend>
              <div className="checkbox-row">
                {logEntries.map((entry) => (
                  <label key={entry.id} className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={selectedLogIds.includes(entry.id)}
                      onChange={() => toggleLogSelection(entry.id)}
                    />
                    <span className="numeric">{entry.id}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ) : null}

          {createError ? (
            <p className="inline-error" role="alert">
              {createError}
            </p>
          ) : null}

          <div className="form-actions">
            <button
              type="submit"
              className="primary-button"
              disabled={creating}
            >
              {creating ? 'Recording…' : 'Record anomaly'}
            </button>
          </div>
        </form>
      ) : null}
    </section>
  );
}
