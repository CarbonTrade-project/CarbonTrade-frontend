import { useState, type FormEvent } from 'react';
import type { CreateSensorInput } from '../../model/types';

export interface AddSensorFormProps {
  readonly onCreateSensor: (input: CreateSensorInput) => Promise<void>;
}

export function AddSensorForm({ onCreateSensor }: AddSensorFormProps) {
  const [id, setId] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [model, setModel] = useState('');
  const [measurementRange, setMeasurementRange] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedId = id.trim();
    const trimmedManufacturer = manufacturer.trim();
    const trimmedModel = model.trim();
    const trimmedRange = measurementRange.trim();

    if (!trimmedId) {
      setErrorMessage('Sensor ID is required.');
      return;
    }
    if (!trimmedManufacturer) {
      setErrorMessage('Manufacturer is required.');
      return;
    }
    if (!trimmedModel) {
      setErrorMessage('Model is required.');
      return;
    }
    if (!trimmedRange) {
      setErrorMessage('Measurement range is required.');
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);
    try {
      await onCreateSensor({
        id: trimmedId,
        manufacturer: trimmedManufacturer,
        model: trimmedModel,
        measurementRange: trimmedRange,
        notes: notes.trim(),
      });
      setId('');
      setManufacturer('');
      setModel('');
      setMeasurementRange('');
      setNotes('');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to create sensor.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      className="inline-form-panel"
      onSubmit={handleSubmit}
      aria-label="Add sensor"
    >
      <h3 className="form-panel-title">Add sensor</h3>
      <div className="form-grid">
        <div className="form-field">
          <label htmlFor="add-sensor-id" className="field-label">
            Sensor ID
          </label>
          <input
            id="add-sensor-id"
            type="text"
            className="text-input numeric"
            placeholder="e.g. S-109"
            value={id}
            onChange={(e) => setId(e.target.value)}
          />
        </div>
        <div className="form-field">
          <label htmlFor="add-sensor-manufacturer" className="field-label">
            Manufacturer
          </label>
          <input
            id="add-sensor-manufacturer"
            type="text"
            className="text-input"
            placeholder="e.g. Siemens"
            value={manufacturer}
            onChange={(e) => setManufacturer(e.target.value)}
          />
        </div>
        <div className="form-field">
          <label htmlFor="add-sensor-model" className="field-label">
            Model
          </label>
          <input
            id="add-sensor-model"
            type="text"
            className="text-input"
            placeholder="e.g. QPA2062-CO2"
            value={model}
            onChange={(e) => setModel(e.target.value)}
          />
        </div>
        <div className="form-field">
          <label htmlFor="add-sensor-range" className="field-label">
            Measurement range
          </label>
          <input
            id="add-sensor-range"
            type="text"
            className="text-input"
            placeholder="e.g. 0–2,000 ppm CO2"
            value={measurementRange}
            onChange={(e) => setMeasurementRange(e.target.value)}
          />
        </div>
      </div>

      <div className="form-field">
        <label htmlFor="add-sensor-notes" className="field-label">
          Notes (optional)
        </label>
        <input
          id="add-sensor-notes"
          type="text"
          className="text-input"
          placeholder="Installation location or calibration notes"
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
          {submitting ? 'Adding…' : 'Add sensor'}
        </button>
      </div>
    </form>
  );
}
