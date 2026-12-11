import { useState } from 'react';
import type { EmployeeRecord, UpdateEmployeeInput } from '../../model/types';
import { Pagination } from '../../components/Pagination';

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
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const currentPage = Math.min(page, Math.max(1, Math.ceil(employees.length / pageSize)));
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
      setErrorMessage('請輸入員工姓名。');
      return;
    }
    if (!trimmedTitle) {
      setErrorMessage('請輸入職稱。');
      return;
    }
    if (!trimmedTel) {
      setErrorMessage('請輸入電話。');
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
        err instanceof Error ? err.message : '無法更新員工資料。',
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
        err instanceof Error ? err.message : '無法移除員工。',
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
      <table className="data-table" aria-label="員工列表">
        <thead>
          <tr>
            <th scope="col">員工編號</th>
            <th scope="col">姓名</th>
            <th scope="col">職稱</th>
            <th scope="col">電話</th>
            <th scope="col">公司所屬</th>
            {canManage ? (
              <th scope="col" className="col-actions">
                操作
              </th>
            ) : null}
          </tr>
        </thead>
        <tbody>
          {employees.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((employee) => {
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
                      aria-label={`編輯員工 ${employee.id} 姓名`}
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
                      aria-label={`編輯員工 ${employee.id} 職稱`}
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
                      aria-label={`編輯員工 ${employee.id} 電話`}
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
                        aria-label={`員工 ${employee.id} 是否隸屬公司`}
                        checked={editIsCompany}
                        onChange={(e) => setEditIsCompany(e.target.checked)}
                      />
                      <span>公司所屬員工</span>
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
                        ? '公司所屬員工'
                        : '外部人員'}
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
                          {isBusy ? '儲存中…' : '儲存'}
                        </button>
                        <button
                          type="button"
                          className="secondary-button button-sm"
                          disabled={isBusy}
                          onClick={cancelEdit}
                        >
                          取消
                        </button>
                      </div>
                    ) : (
                      <div className="inline-actions">
                        <button
                          type="button"
                          className="secondary-button button-sm"
                          aria-label={`編輯${employee.name}`}
                          disabled={isBusy}
                          onClick={() => startEdit(employee)}
                        >
                          編輯
                        </button>
                        <button
                          type="button"
                          className="danger-button button-sm"
                          aria-label={`移除${employee.name}`}
                          disabled={isBusy}
                          onClick={() => void handleRemove(employee.id)}
                        >
                          移除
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
      <Pagination currentPage={currentPage} pageSize={pageSize} totalItems={employees.length} onPageChange={setPage} />
    </div>
  );
}
