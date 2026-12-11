import { FactoryHeaderTabs } from '../../components/FactoryHeaderTabs';
import {
  EmptyMessage,
  LoadingMessage,
  NotFoundMessage,
  ReadErrorMessage,
} from '../../components/QueryStateView';
import type { FactoryTab } from '../../controller/navigation';
import { AddSensorForm } from './AddSensorForm';
import { SensorIdFilter } from './SensorIdFilter';
import { SensorTable } from './SensorTable';
import { useSensorListController } from './useSensorListController';
import { useState } from 'react';
import { Pagination } from '../../components/Pagination';

export interface SensorListPageProps {
  readonly factoryId: string;
  readonly onBackToFactories: () => void;
  readonly onSelectTab: (tab: FactoryTab) => void;
  readonly onOpenSensor: (sensorId: string) => void;
}

export function SensorListPage({
  factoryId,
  onBackToFactories,
  onSelectTab,
  onOpenSensor,
}: SensorListPageProps) {
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const {
    queryState,
    sensorIdQuery,
    setSensorIdQuery,
    filteredSensors,
    canManageSensors,
    createSensor,
  } = useSensorListController(factoryId);

  const backToFactoryList = {
    label: '返回工廠列表',
    href: '#/',
    onClick: onBackToFactories,
  };

  if (queryState.status === 'loading') {
    return (
      <section className="page-section">
        <LoadingMessage label="正在載入感測器…" />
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
        <EmptyMessage title="此工廠尚無感測器紀錄。" />
      </section>
    );
  }

  const { factory, sensors } = queryState.data;

  return (
    <section className="page-section" aria-label="工廠感測器">
      <FactoryHeaderTabs
        factory={factory}
        activeTab="sensors"
        onSelectTab={onSelectTab}
        onBackToFactories={onBackToFactories}
      />

      <div className="tab-panel">
        <h2 className="section-heading">感測器</h2>

        {canManageSensors ? (
          <AddSensorForm onCreateSensor={createSensor} />
        ) : null}

        {sensors.length === 0 ? (
          <EmptyMessage
            title="尚無感測器"
            description={`${factory.name} 尚未登記感測器。`}
          />
        ) : (
          <>
            <SensorIdFilter
              value={sensorIdQuery}
              onChange={setSensorIdQuery}
              visibleCount={filteredSensors.length}
              totalCount={sensors.length}
            />

            {filteredSensors.length === 0 ? (
              <EmptyMessage
                title="找不到符合條件的感測器"
                description={`${factory.name} 沒有符合「${sensorIdQuery}」的感測器編號。`}
              />
            ) : (
              <>
                <SensorTable
                  factoryId={factory.id}
                  sensors={filteredSensors.slice((Math.min(page, Math.max(1, Math.ceil(filteredSensors.length / pageSize))) - 1) * pageSize, Math.min(page, Math.max(1, Math.ceil(filteredSensors.length / pageSize))) * pageSize)}
                  onOpenSensor={onOpenSensor}
                />
                <Pagination currentPage={Math.min(page, Math.max(1, Math.ceil(filteredSensors.length / pageSize)))} pageSize={pageSize} totalItems={filteredSensors.length} onPageChange={setPage} />
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}
