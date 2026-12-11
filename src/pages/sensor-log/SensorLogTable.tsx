import { useState } from 'react';
import type { SensorLogEntry, UpdateSensorLogInput } from '../../model/types';

export interface SensorLogTableProps {
  readonly entries: readonly SensorLogEntry[];
  readonly canEdit?: boolean;
  readonly onUpdateLog?: (
    logId: string,
    input: UpdateSensorLogInput,
  ) => Promise<void>;
}

export function SensorLogTable({
  entries,
  canEdit = false,
  onUpdateLog,
}: SensorLogTableProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTimestamp, setEditTimestamp] = useState('');
  const [editText, setEditText] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function startEdit(entry: SensorLogEntry) {
    setEditingId(entry.id);
    setEditTimestamp(entry.timestamp);
    setEditText(entry.text);
    setErrorMessage(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setErrorMessage(null);
  }

  async function saveEdit(logId: string) {
    if (!onUpdateLog) {
      return;
    }
    const trimmedTimestamp = editTimestamp.trim();
    const trimmedText = editText.trim();
    if (!trimmedTimestamp) {
      setErrorMessage('Log timestamp is required.');
      return;
    }
    if (!trimmedText) {
      setErrorMessage('Log text cannot be empty.');
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);
    try {
      await onUpdateLog(logId, {
        timestamp: trimmedTimestamp,
        text: trimmedText,
      });
      setEditingId(null);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to update log entry.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="table-wrap">
      {errorMessage ? (
        <p className="inline-error" role="alert">
          {errorMessage}
        </p>
      ) : null}
      <table className="data-table" aria-label="Sensor log entries">
        <thead>
          <tr>
            <th scope="col" className="col-id">
              Log ID
            </th>
            <th scope="col" className="col-timestamp">
              Time
            </th>
            <th scope="col">Log entry</th>
            {canEdit ? (
              <th scope="col" className="col-actions">
                Actions
              </th>
            ) : null}
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => {
            const isEditing = canEdit && editingId === entry.id;
            return (
              <tr
                key={entry.id}
                data-testid={`sensor-log-row-${entry.id}`}
                className={isEditing ? 'inline-edit-row' : undefined}
              >
                <td className="numeric col-id">{entry.id}</td>
                <td className="numeric col-timestamp">
                  {isEditing ? (
                    <input
                      type="text"
                      className="text-input inline-input"
                      aria-label={`Edit timestamp for ${entry.id}`}
                      value={editTimestamp}
                      onChange={(e) => setEditTimestamp(e.target.value)}
                    />
                  ) : (
                    entry.timestamp
                  )}
                </td>
                <td>
                  {isEditing ? (
                    <input
                      type="text"
                      className="text-input inline-input"
                      aria-label={`Edit log text for ${entry.id}`}
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                    />
                  ) : (
                    entry.text
                  )}
                </td>
                {canEdit ? (
                  <td className="col-actions">
                    {isEditing ? (
                      <div className="inline-actions">
                        <button
                          type="button"
                          className="primary-button button-sm"
                          disabled={submitting}
                          onClick={() => void saveEdit(entry.id)}
                        >
                          {submitting ? 'Saving…' : 'Save'}
                        </button>
                        <button
                          type="button"
                          className="secondary-button button-sm"
                          disabled={submitting}
                          onClick={cancelEdit}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="secondary-button button-sm"
                        aria-label={`Edit log ${entry.id}`}
                        onClick={() => startEdit(entry)}
                      >
                        Edit
                      </button>
                    )}
                  </td>
                ) : null}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
