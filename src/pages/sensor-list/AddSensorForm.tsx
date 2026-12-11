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
      setErrorMessage('請輸入感測器編號。');
      return;
    }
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
        err instanceof Error ? err.message : '無法新增感測器。',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      className="inline-form-panel"
      onSubmit={handleSubmit}
      aria-label="新增感測器"
    >
      <h3 className="form-panel-title">新增感測器</h3>
      <div className="form-grid">
        <div className="form-field">
          <label htmlFor="add-sensor-id" className="field-label">
            感測器編號
          </label>
          <input
            id="add-sensor-id"
            type="text"
            className="text-input numeric"
            placeholder="例如：S-109"
            value={id}
            onChange={(e) => setId(e.target.value)}
          />
        </div>
        <div className="form-field">
          <label htmlFor="add-sensor-manufacturer" className="field-label">
            廠牌
          </label>
          <input
            id="add-sensor-manufacturer"
            type="text"
            className="text-input"
            placeholder="例如：Siemens"
            value={manufacturer}
            onChange={(e) => setManufacturer(e.target.value)}
          />
        </div>
        <div className="form-field">
          <label htmlFor="add-sensor-model" className="field-label">
            型號
          </label>
          <input
            id="add-sensor-model"
            type="text"
            className="text-input"
            placeholder="例如：QPA2062-CO2"
            value={model}
            onChange={(e) => setModel(e.target.value)}
          />
        </div>
        <div className="form-field">
          <label htmlFor="add-sensor-range" className="field-label">
            資料範圍
          </label>
          <input
            id="add-sensor-range"
            type="text"
            className="text-input"
            placeholder="例如：0–2,000 ppm 二氧化碳"
            value={measurementRange}
            onChange={(e) => setMeasurementRange(e.target.value)}
          />
        </div>
      </div>

      <div className="form-field">
        <label htmlFor="add-sensor-notes" className="field-label">
            備註（選填）
        </label>
        <input
          id="add-sensor-notes"
          type="text"
          className="text-input"
          placeholder="安裝位置或校正備註"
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
          {submitting ? '新增中…' : '新增感測器'}
        </button>
      </div>
    </form>
  );
}
