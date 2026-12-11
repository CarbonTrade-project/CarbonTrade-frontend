import { FactoryHeaderTabs } from '../../components/FactoryHeaderTabs';
import {
  EmptyMessage,
  LoadingMessage,
  NotFoundMessage,
  ReadErrorMessage,
} from '../../components/QueryStateView';
import type { FactoryTab } from '../../controller/navigation';
import { AddEmployeeForm } from './AddEmployeeForm';
import { EmployeeTable } from './EmployeeTable';
import { useEmployeeListController } from './useEmployeeListController';

export interface EmployeeListPageProps {
  readonly factoryId: string;
  readonly onBackToFactories: () => void;
  readonly onSelectTab: (tab: FactoryTab) => void;
}

export function EmployeeListPage({
  factoryId,
  onBackToFactories,
  onSelectTab,
}: EmployeeListPageProps) {
  const {
    queryState,
    canManageEmployees,
    addEmployee,
    createEmployee,
    updateEmployee,
    deleteEmployee,
  } = useEmployeeListController(factoryId);

  const backToFactoryList = {
    label: 'Back to factory list',
    href: '#/',
    onClick: onBackToFactories,
  };

  if (queryState.status === 'loading') {
    return (
      <section className="page-section">
        <LoadingMessage label="Loading employees…" />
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
        <EmptyMessage title="No employees recorded for this factory." />
      </section>
    );
  }

  const { factory, employees, availableEmployees } = queryState.data;

  return (
    <section className="page-section" aria-label="Factory employees">
      <FactoryHeaderTabs
        factory={factory}
        activeTab="employees"
        onSelectTab={onSelectTab}
        onBackToFactories={onBackToFactories}
      />

      <div className="tab-panel">
        <h2 className="section-heading">Employees</h2>

        {canManageEmployees && (
          <AddEmployeeForm
            factoryName={factory.name}
            availableEmployees={availableEmployees}
            onAddEmployee={addEmployee}
            onCreateEmployee={createEmployee}
          />
        )}

        {employees.length === 0 ? (
          <EmptyMessage
            title="No employees"
            description={`${factory.name} has no employee contact records.`}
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
    </section>
  );
}
