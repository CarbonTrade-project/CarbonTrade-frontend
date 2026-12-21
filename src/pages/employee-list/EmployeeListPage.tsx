import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { FactoryHeaderTabs } from '../../components/FactoryHeaderTabs';
import {
  EmptyMessage,
  NotFoundMessage,
  ReadErrorMessage,
  TableSkeleton,
} from '../../components/QueryStateView';
import { AddEmployeeForm } from './AddEmployeeForm';
import { EmployeeTable } from './EmployeeTable';
import { useEmployeeListController } from './useEmployeeListController';

export function EmployeeListPage() {
  const { factoryId = '' } = useParams();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const {
    queryState,
    canManageEmployees,
    searchAvailableEmployee,
    addEmployee,
    updateEmployee,
    deleteEmployee,
  } = useEmployeeListController(factoryId, searchQuery);

  const backToFactoryList = {
    label: '返回工廠列表',
    href: '/',
  };

  if (queryState.status === 'loading') {
    return (
      <section className="page-section">
        <TableSkeleton rows={5} columns={4} label="正在載入員工資料…" />
      </section>
    );
  }

  if (queryState.status === 'error') {
    return (
      <section className="page-section">
        <ReadErrorMessage
          message={queryState.message}
          backLink={backToFactoryList}
        />
      </section>
    );
  }

  if (queryState.status === 'not-found') {
    return (
      <section className="page-section">
        <NotFoundMessage
          message={queryState.message}
          backLink={backToFactoryList}
        />
      </section>
    );
  }

  if (queryState.status === 'empty') {
    return (
      <section className="page-section">
        <EmptyMessage title="此工廠尚無員工紀錄。" />
      </section>
    );
  }

  const { factory, employees } = queryState.data;

  return (
    <section className="page-section" aria-label="工廠員工">
      <FactoryHeaderTabs
        factory={factory}
        activeTab="employees"
      />

      <div className="tab-panel">
        <div className="list-toolbar">
          <div className="filter-bar">
            <div className="filter-control">
              <label htmlFor="employee-search-filter" className="meta-label">
                搜尋員工編號、姓名、職稱或電話
              </label>
              <input
                id="employee-search-filter"
                type="search"
                className="filter-input"
                placeholder="例如：EMP-001、林美華"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
              />
            </div>
            <p className="filter-count numeric" aria-live="polite">
              共 {employees.length} 筆
            </p>
          </div>

          {canManageEmployees ? (
            <button
              type="button"
              className="icon-add-button"
              aria-label="新增員工"
              title="新增員工"
              onClick={() => setIsAddOpen(true)}
            >
              +
            </button>
          ) : null}
        </div>

        {employees.length === 0 ? (
          <EmptyMessage
            title={searchQuery.trim() ? '找不到符合條件的員工' : '尚無員工資料'}
            description={
              searchQuery.trim()
                ? `沒有符合「${searchQuery.trim()}」的員工資料。`
                : `${factory.name} 尚無員工聯絡資料。`
            }
          />
        ) : (
          <EmployeeTable
            employees={employees}
            canManage={canManageEmployees}
            onUpdateEmployee={updateEmployee}
            onDeleteEmployee={deleteEmployee}
          />
        )}
      </div>

      {isAddOpen ? (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsAddOpen(false);
          }}
        >
          <section
            className="modal-panel"
            role="dialog"
            aria-modal="true"
            aria-label="新增員工"
          >
            <header className="modal-header">
              <h2 className="section-heading">新增員工</h2>
              <button
                type="button"
                className="secondary-button button-sm"
                aria-label="關閉彈出視窗"
                onClick={() => setIsAddOpen(false)}
              >
                關閉
              </button>
            </header>
            <div className="modal-content">
              <AddEmployeeForm
                factoryName={factory.name}
                onSearchEmployee={searchAvailableEmployee}
                onAddEmployee={async (employeeUserId) => {
                  await addEmployee(employeeUserId);
                  setIsAddOpen(false);
                }}
              />
            </div>
          </section>
        </div>
      ) : null}
    </section>
  );
}
