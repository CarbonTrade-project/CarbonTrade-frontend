import { useState, type FormEvent } from 'react';
import type { AuthUser } from '../../model/authTypes';

export interface AddEmployeeFormProps {
  readonly factoryName: string;
  readonly onSearchEmployee: (query: string) => Promise<AuthUser | null>;
  readonly onAddEmployee: (employeeUserId: string) => Promise<void>;
}

export function AddEmployeeForm({
  factoryName,
  onSearchEmployee,
  onAddEmployee,
}: AddEmployeeFormProps) {
  const [query, setQuery] = useState('');
  const [employeeMatch, setEmployeeMatch] = useState<AuthUser | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const searchText = query.trim();
    setEmployeeMatch(null);
    setStatusMessage(null);
    setErrorMessage(null);

    if (searchText.length < 2) {
      setErrorMessage('請輸入至少 2 個字元再搜尋。');
      return;
    }

    setIsSearching(true);
    try {
      const match = await onSearchEmployee(searchText);
      setEmployeeMatch(match);
      if (!match) {
        setErrorMessage('找不到尚未隸屬工廠的員工。');
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : '搜尋員工時發生錯誤。',
      );
    } finally {
      setIsSearching(false);
    }
  }

  async function handleAdd() {
    if (!employeeMatch) {
      return;
    }

    setErrorMessage(null);
    setStatusMessage(null);
    setIsSubmitting(true);
    try {
      await onAddEmployee(employeeMatch.id);
      setStatusMessage(`已將 ${employeeMatch.displayName} 加入${factoryName}。`);
      setQuery('');
      setEmployeeMatch(null);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : '無法將員工加入工廠。',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="owner-manage-panel" aria-label="搜尋並加入既有員工">
      <p className="meta-label">廠區負責人操作</p>
      <h3 className="owner-panel-heading">將員工加入{factoryName}</h3>

      <form
        className="owner-inline-form"
        onSubmit={(event) => void handleSearch(event)}
      >
        <div className="filter-control">
          <label htmlFor="employee-search" className="meta-label">
            依員工編號、姓名或帳號搜尋
          </label>
          <input
            id="employee-search"
            type="search"
            className="filter-input"
            placeholder="輸入員工資訊"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setEmployeeMatch(null);
              setErrorMessage(null);
            }}
          />
        </div>
        <button
          type="submit"
          className="secondary-button"
          disabled={isSearching || query.trim().length < 2}
        >
          {isSearching ? '搜尋中…' : '搜尋員工'}
        </button>
      </form>

      {employeeMatch ? (
        <div className="employee-search-result" role="status">
          <div>
            <strong>{employeeMatch.displayName}</strong>
            <p className="state-description">
              員工編號：{employeeMatch.id} · 帳號：{employeeMatch.username}
              {employeeMatch.jobTitle ? ` · ${employeeMatch.jobTitle}` : ''}
            </p>
          </div>
          <button
            type="button"
            className="primary-button"
            disabled={isSubmitting}
            onClick={() => void handleAdd()}
          >
            {isSubmitting ? '加入中…' : '加入工廠'}
          </button>
        </div>
      ) : null}

      {statusMessage ? (
        <p className="inline-status" role="status">
          {statusMessage}
        </p>
      ) : null}
      {errorMessage ? (
        <p className="inline-error" role="alert">
          {errorMessage}
        </p>
      ) : null}
    </section>
  );
}
