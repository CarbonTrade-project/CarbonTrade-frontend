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
    searchAvailableEmployee,
    addEmployee,
    updateEmployee,
    deleteEmployee,
  } = useEmployeeListController(factoryId);

  const backToFactoryList = {
    label: '返回工廠列表',
    href: '#/',
    onClick: onBackToFactories,
  };

  if (queryState.status === 'loading') {
    return (
      <section className="page-section">
        <LoadingMessage label="正在載入員工資料…" />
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
        onSelectTab={onSelectTab}
        onBackToFactories={onBackToFactories}
      />

      <div className="tab-panel">
        <h2 className="section-heading">員工</h2>

        {canManageEmployees && (
          <AddEmployeeForm
            factoryName={factory.name}
            onSearchEmployee={searchAvailableEmployee}
            onAddEmployee={addEmployee}
          />
        )}

        {employees.length === 0 ? (
          <EmptyMessage
            title="尚無員工資料"
            description={`${factory.name} 尚無員工聯絡資料。`}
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
