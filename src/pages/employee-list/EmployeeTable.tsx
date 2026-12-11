import { useState } from 'react';
import type { EmployeeRecord, UpdateEmployeeInput } from '../../model/types';

export interface EmployeeTableProps {
  readonly employees: readonly EmployeeRecord[];
  readonly canManage?: boolean;
  readonly onUpdateEmployee?: (
    employeeId: string,
    input: UpdateEmployeeInput,
  ) => Promise<void>;
  readonly onDeleteEmployee?: (employeeId: string) => Promise<void>;
}

export function EmployeeTable({
  employees,
  canManage = false,
  onUpdateEmployee,
  onDeleteEmployee,
}: EmployeeTableProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editJobTitle, setEditJobTitle] = useState('');
  const [editTelephone, setEditTelephone] = useState('');
  const [editIsCompany, setEditIsCompany] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  function startEdit(employee: EmployeeRecord) {
    setEditingId(employee.id);
    setEditName(employee.name);
    setEditJobTitle(employee.jobTitle);
    setEditTelephone(employee.telephone);
    setEditIsCompany(employee.isCompanyEmployee);
    setErrorMessage(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setErrorMessage(null);
  }

  async function saveEdit(employeeId: string) {
    if (!onUpdateEmployee) {
      return;
    }
    const trimmedName = editName.trim();
    const trimmedTitle = editJobTitle.trim();
    const trimmedTel = editTelephone.trim();
    if (!trimmedName) {
      setErrorMessage('Employee name is required.');
      return;
    }
    if (!trimmedTitle) {
      setErrorMessage('Job title is required.');
      return;
    }
    if (!trimmedTel) {
      setErrorMessage('Telephone number is required.');
      return;
    }

    setBusyId(employeeId);
    setErrorMessage(null);
    try {
      await onUpdateEmployee(employeeId, {
        name: trimmedName,
        jobTitle: trimmedTitle,
        telephone: trimmedTel,
        isCompanyEmployee: editIsCompany,
      });
      setEditingId(null);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to update employee.',
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleRemove(employeeId: string) {
    if (!onDeleteEmployee) {
      return;
    }
    setBusyId(employeeId);
    setErrorMessage(null);
    try {
      await onDeleteEmployee(employeeId);
      if (editingId === employeeId) {
        setEditingId(null);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to remove employee.',
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="table-wrap">
      {errorMessage ? (
        <p className="inline-error" role="alert">
          {errorMessage}
        </p>
      ) : null}
      <table className="data-table" aria-label="Employees">
        <thead>
          <tr>
            <th scope="col">Employee ID</th>
            <th scope="col">Name</th>
            <th scope="col">Job title</th>
            <th scope="col">Telephone</th>
            <th scope="col">Company affiliation</th>
            {canManage ? (
              <th scope="col" className="col-actions">
                Actions
              </th>
            ) : null}
          </tr>
        </thead>
        <tbody>
          {employees.map((employee) => {
            const isEditing = canManage && editingId === employee.id;
            const isBusy = busyId === employee.id;
            return (
              <tr
                key={employee.id}
                data-testid={`employee-row-${employee.id}`}
                className={isEditing ? 'inline-edit-row' : undefined}
              >
                <td className="numeric">{employee.id}</td>
                <td>
                  {isEditing ? (
                    <input
                      type="text"
                      className="text-input inline-input"
                      aria-label={`Edit name for ${employee.id}`}
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                    />
                  ) : (
                    employee.name
                  )}
                </td>
                <td>
                  {isEditing ? (
                    <input
                      type="text"
                      className="text-input inline-input"
                      aria-label={`Edit job title for ${employee.id}`}
                      value={editJobTitle}
                      onChange={(e) => setEditJobTitle(e.target.value)}
                    />
                  ) : (
                    employee.jobTitle
                  )}
                </td>
                <td className="numeric">
                  {isEditing ? (
                    <input
                      type="text"
                      className="text-input inline-input numeric"
                      aria-label={`Edit telephone for ${employee.id}`}
                      value={editTelephone}
                      onChange={(e) => setEditTelephone(e.target.value)}
                    />
                  ) : (
                    employee.telephone
                  )}
                </td>
                <td>
                  {isEditing ? (
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        aria-label={`Company employee for ${employee.id}`}
                        checked={editIsCompany}
                        onChange={(e) => setEditIsCompany(e.target.checked)}
                      />
                      <span>Company employee</span>
                    </label>
                  ) : (
                    <span
                      className={`status-badge ${
                        employee.isCompanyEmployee
                          ? 'affiliation-internal'
                          : 'affiliation-external'
                      }`}
                    >
                      {employee.isCompanyEmployee
                        ? 'Company employee'
                        : 'External personnel'}
                    </span>
                  )}
                </td>
                {canManage ? (
                  <td className="col-actions">
                    {isEditing ? (
                      <div className="inline-actions">
                        <button
                          type="button"
                          className="primary-button button-sm"
                          disabled={isBusy}
                          onClick={() => void saveEdit(employee.id)}
                        >
                          {isBusy ? 'Saving…' : 'Save'}
                        </button>
                        <button
                          type="button"
                          className="secondary-button button-sm"
                          disabled={isBusy}
                          onClick={cancelEdit}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="inline-actions">
                        <button
                          type="button"
                          className="secondary-button button-sm"
                          aria-label={`Edit ${employee.name}`}
                          disabled={isBusy}
                          onClick={() => startEdit(employee)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="danger-button button-sm"
                          aria-label={`Remove ${employee.name}`}
                          disabled={isBusy}
                          onClick={() => void handleRemove(employee.id)}
                        >
                          Remove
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
  );
}
