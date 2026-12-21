import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { FactoryHeaderTabs } from '../../components/FactoryHeaderTabs';
import { Pagination } from '../../components/Pagination';
import {
  EmptyMessage,
  NotFoundMessage,
  ReadErrorMessage,
  TableSkeleton,
} from '../../components/QueryStateView';
import { AddSensorForm } from './AddSensorForm';
import { SensorDrawer } from './SensorDrawer';
import { SensorIdFilter } from './SensorIdFilter';
import { SensorTable } from './SensorTable';
import { useSensorListController } from './useSensorListController';

export function SensorListPage() {
  const { factoryId = '' } = useParams();
  const [page, setPage] = useState(1);
  const [activeSensorId, setActiveSensorId] = useState<string | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const pageSize = 20;

  const {
    queryState,
    sensorIdQuery,
    setSensorIdQuery,
    filteredSensors,
    canManageSensors,
    createSensor,
    updateSensor,
    deleteSensor,
  } = useSensorListController(factoryId);

  const backToFactoryList = {
    label: '返回工廠列表',
    href: '/',
  };

  if (queryState.status === 'loading') {
    return (
      <section className="page-section">
        <TableSkeleton rows={5} columns={3} label="正在載入感測器…" />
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
  const activeSensor = activeSensorId
    ? sensors.find((sensor) => sensor.id === activeSensorId) ?? null
    : null;
  const totalPages = Math.max(1, Math.ceil(filteredSensors.length / pageSize));
  const currentPage = Math.min(page, totalPages);

  return (
    <section className="page-section" aria-label="工廠感測器">
      <FactoryHeaderTabs
        factory={factory}
        activeTab="sensors"
      />

      <div className="tab-panel">
        <div className="list-toolbar">
          <SensorIdFilter
            value={sensorIdQuery}
            onChange={setSensorIdQuery}
            visibleCount={filteredSensors.length}
            totalCount={sensors.length}
          />
          {canManageSensors ? (
            <button
              type="button"
              className="icon-add-button"
              aria-label="新增感測器"
              title="新增感測器"
              onClick={() => setIsAddOpen(true)}
            >
              +
            </button>
          ) : null}
        </div>

        {sensors.length === 0 ? (
          <EmptyMessage
            title={sensorIdQuery.trim() ? '找不到符合條件的感測器' : '尚無感測器'}
            description={
              sensorIdQuery.trim()
                ? `${factory.name} 沒有符合「${sensorIdQuery.trim()}」的感測器。`
                : `${factory.name} 尚未登記感測器。`
            }
          />
        ) : (
          <>
            <SensorTable
              sensors={filteredSensors.slice(
                (currentPage - 1) * pageSize,
                currentPage * pageSize,
              )}
              selectedSensorId={activeSensor?.id ?? null}
              onSelectSensor={(sensor) => setActiveSensorId(sensor.id)}
            />
            <Pagination
              currentPage={currentPage}
              pageSize={pageSize}
              totalItems={filteredSensors.length}
              onPageChange={setPage}
            />
          </>
        )}
      </div>

      {activeSensor ? (
        <SensorDrawer
          key={activeSensor.id}
          factoryId={factory.id}
          factoryName={factory.name}
          sensor={activeSensor}
          canManage={canManageSensors}
          onUpdateSensor={updateSensor}
          onDeleteSensor={deleteSensor}
          onClose={() => setActiveSensorId(null)}
        />
      ) : null}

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
            aria-label="新增感測器"
          >
            <header className="modal-header">
              <h2 className="section-heading">新增感測器</h2>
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
              <AddSensorForm
                onCreateSensor={async (input) => {
                  await createSensor(input);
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
