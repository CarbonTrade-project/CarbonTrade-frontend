import { useState, type FormEvent } from 'react';
import type { SensorDetails, UpdateSensorInput } from '../../model/types';

export interface EditSensorFormProps {
  readonly sensor: SensorDetails;
  readonly onSave: (input: UpdateSensorInput) => Promise<void>;
  readonly onCancel: () => void;
}

export function EditSensorForm({
  sensor,
  onSave,
  onCancel,
}: EditSensorFormProps) {
  const [manufacturer, setManufacturer] = useState(sensor.manufacturer);
  const [model, setModel] = useState(sensor.model);
  const [measurementRange, setMeasurementRange] = useState(
    sensor.measurementRange,
  );
  const [notes, setNotes] = useState(sensor.notes);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedManufacturer = manufacturer.trim();
    const trimmedModel = model.trim();
    const trimmedRange = measurementRange.trim();

    if (!trimmedManufacturer) {
      setErrorMessage('請輸入廠牌。');
      return;
    }
    if (!trimmedModel) {
      setErrorMessage('請輸入型號。');
      return;
    }
    if (!trimmedRange) {
      setErrorMessage('請輸入資料範圍。');
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);
    try {
      await onSave({
        manufacturer: trimmedManufacturer,
        model: trimmedModel,
        measurementRange: trimmedRange,
        notes: notes.trim(),
      });
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : '無法儲存感測器變更。',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      className="inline-form-panel"
      onSubmit={handleSubmit}
      aria-label={`編輯感測器 ${sensor.id}`}
    >
      <h2 className="form-panel-title">編輯感測器 {sensor.id}</h2>
      <div className="form-grid">
        <div className="form-field">
          <label htmlFor="edit-sensor-manufacturer" className="field-label">
            廠牌
          </label>
          <input
            id="edit-sensor-manufacturer"
            type="text"
            className="text-input"
            value={manufacturer}
            onChange={(e) => setManufacturer(e.target.value)}
          />
        </div>
        <div className="form-field">
          <label htmlFor="edit-sensor-model" className="field-label">
            型號
          </label>
          <input
            id="edit-sensor-model"
            type="text"
            className="text-input"
            value={model}
            onChange={(e) => setModel(e.target.value)}
          />
        </div>
        <div className="form-field">
          <label htmlFor="edit-sensor-range" className="field-label">
            資料範圍
          </label>
          <input
            id="edit-sensor-range"
            type="text"
            className="text-input"
            value={measurementRange}
            onChange={(e) => setMeasurementRange(e.target.value)}
          />
        </div>
      </div>

      <div className="form-field">
        <label htmlFor="edit-sensor-notes" className="field-label">
          備註
        </label>
        <input
          id="edit-sensor-notes"
          type="text"
          className="text-input"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      {errorMessage ? (
        <p className="inline-error" role="alert">
          {errorMessage}
        </p>
      ) : null}

      <div className="form-actions">
        <button
          type="submit"
          className="primary-button"
          disabled={submitting}
        >
          {submitting ? '儲存中…' : '儲存變更'}
        </button>
        <button
          type="button"
          className="secondary-button"
          disabled={submitting}
          onClick={onCancel}
        >
          取消
        </button>
      </div>
    </form>
  );
}
