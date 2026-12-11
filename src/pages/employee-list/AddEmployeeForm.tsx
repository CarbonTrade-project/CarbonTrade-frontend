import { useState, type FormEvent } from 'react';
import type { AuthUser } from '../../model/authTypes';
import type { CreateEmployeeInput } from '../../model/types';

export interface AddEmployeeFormProps {
  readonly factoryName: string;
  readonly availableEmployees: readonly AuthUser[];
  readonly onAddEmployee: (
    employeeUserId: string,
    isCompanyEmployee?: boolean,
  ) => Promise<void>;
  readonly onCreateEmployee: (input: CreateEmployeeInput) => Promise<void>;
}

export function AddEmployeeForm({
  factoryName,
  availableEmployees,
  onAddEmployee,
  onCreateEmployee,
}: AddEmployeeFormProps) {
  const [selectedId, setSelectedId] = useState('');
  const [accountIsCompany, setAccountIsCompany] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [directName, setDirectName] = useState('');
  const [directJobTitle, setDirectJobTitle] = useState('');
  const [directTelephone, setDirectTelephone] = useState('');
  const [directIsCompany, setDirectIsCompany] = useState(true);
  const [creatingDirect, setCreatingDirect] = useState(false);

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
      await onAddEmployee(effectiveSelectedId, accountIsCompany);
      setSelectedId('');
      setAccountIsCompany(true);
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

  async function handleCreateDirect(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = directName.trim();
    const trimmedTitle = directJobTitle.trim();
    const trimmedTel = directTelephone.trim();
    if (!trimmedName || !trimmedTitle || !trimmedTel) {
      setErrorMessage('Name, job title, and telephone are required.');
      return;
    }

    setErrorMessage(null);
    setStatusMessage(null);
    setCreatingDirect(true);
    try {
      await onCreateEmployee({
        name: trimmedName,
        jobTitle: trimmedTitle,
        telephone: trimmedTel,
        isCompanyEmployee: directIsCompany,
      });
      setDirectName('');
      setDirectJobTitle('');
      setDirectTelephone('');
      setDirectIsCompany(true);
      setStatusMessage(`Created employee record for ${trimmedName}.`);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to create employee.',
      );
    } finally {
      setCreatingDirect(false);
    }
  }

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
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={accountIsCompany}
              onChange={(event) => setAccountIsCompany(event.target.checked)}
            />
            <span>Company employee</span>
          </label>
          <button
            type="submit"
            className="primary-button"
            disabled={isSubmitting || effectiveSelectedId === ''}
          >
            {isSubmitting ? 'Adding…' : 'Add employee'}
          </button>
        </form>
      )}

      <form
        className="direct-employee-form"
        onSubmit={handleCreateDirect}
        aria-label="Create direct employee record"
      >
        <p className="meta-label">Or create a direct personnel record</p>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="direct-emp-name" className="field-label">
              Name
            </label>
            <input
              id="direct-emp-name"
              type="text"
              className="text-input"
              placeholder="Full name"
              value={directName}
              onChange={(e) => setDirectName(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label htmlFor="direct-emp-title" className="field-label">
              Job title
            </label>
            <input
              id="direct-emp-title"
              type="text"
              className="text-input"
              placeholder="Role or title"
              value={directJobTitle}
              onChange={(e) => setDirectJobTitle(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label htmlFor="direct-emp-tel" className="field-label">
              Telephone
            </label>
            <input
              id="direct-emp-tel"
              type="text"
              className="text-input numeric"
              placeholder="02-0000-0000"
              value={directTelephone}
              onChange={(e) => setDirectTelephone(e.target.value)}
            />
          </div>
        </div>
        <div className="form-actions">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={directIsCompany}
              onChange={(e) => setDirectIsCompany(e.target.checked)}
            />
            <span>Company employee</span>
          </label>
          <button
            type="submit"
            className="secondary-button"
            disabled={creatingDirect}
          >
            {creatingDirect ? 'Creating…' : 'Create employee'}
          </button>
        </div>
      </form>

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
