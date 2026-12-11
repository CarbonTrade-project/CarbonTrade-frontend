import { useState } from 'react';
import type { AuthUser } from '../../model/authTypes';

export interface AddEmployeeFormProps {
  readonly factoryName: string;
  readonly availableEmployees: readonly AuthUser[];
  readonly onAddEmployee: (employeeUserId: string) => Promise<void>;
}

export function AddEmployeeForm({
  factoryName,
  availableEmployees,
  onAddEmployee,
}: AddEmployeeFormProps) {
  const [selectedId, setSelectedId] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const effectiveSelectedId =
    selectedId !== '' &&
    availableEmployees.some((employee) => employee.id === selectedId)
      ? selectedId
      : availableEmployees.length > 0
        ? availableEmployees[0].id
        : '';

  const handleSubmit = async () => {
    if (!effectiveSelectedId) {
      return;
    }
    setErrorMessage(null);
    setStatusMessage(null);
    setIsSubmitting(true);
    try {
      const target = availableEmployees.find(
        (employee) => employee.id === effectiveSelectedId,
      );
      await onAddEmployee(effectiveSelectedId);
      setSelectedId('');
      setStatusMessage(
        target
          ? `Added ${target.displayName} to ${factoryName}.`
          : `Employee added to ${factoryName}.`,
      );
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to add employee.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      className="owner-manage-panel"
      aria-label="Add employee to factory"
    >
      <p className="meta-label">Factory Owner action</p>
      <h3 className="owner-panel-heading">Add employee to {factoryName}</h3>

      {availableEmployees.length === 0 ? (
        <p className="state-description">
          All registered employee accounts are already assigned to this factory.
        </p>
      ) : (
        <form
          className="owner-inline-form"
          onSubmit={(event) => {
            event.preventDefault();
            void handleSubmit();
          }}
        >
          <div className="filter-control">
            <label htmlFor="add-employee-select" className="meta-label">
              Registered employee
            </label>
            <select
              id="add-employee-select"
              className="filter-select"
              value={effectiveSelectedId}
              onChange={(event) => setSelectedId(event.target.value)}
            >
              {availableEmployees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.displayName} ({employee.username}) —{' '}
                  {employee.jobTitle ?? 'Employee'}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="primary-button"
            disabled={isSubmitting || effectiveSelectedId === ''}
          >
            {isSubmitting ? 'Adding…' : 'Add employee'}
          </button>
        </form>
      )}

      {statusMessage && (
        <p className="inline-status" role="status">
          {statusMessage}
        </p>
      )}
      {errorMessage && (
        <p className="inline-error" role="alert">
          {errorMessage}
        </p>
      )}
    </section>
  );
}
