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
  const {
    queryState,
    sensorIdQuery,
    setSensorIdQuery,
    filteredSensors,
    canManageSensors,
    createSensor,
  } = useSensorListController(factoryId);

  const backToFactoryList = {
    label: 'Back to factory list',
    href: '#/',
    onClick: onBackToFactories,
  };

  if (queryState.status === 'loading') {
    return (
      <section className="page-section">
        <LoadingMessage label="Loading sensors…" />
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
        <EmptyMessage title="No sensors recorded for this factory." />
      </section>
    );
  }

  const { factory, sensors } = queryState.data;

  return (
    <section className="page-section" aria-label="Factory sensors">
      <FactoryHeaderTabs
        factory={factory}
        activeTab="sensors"
        onSelectTab={onSelectTab}
        onBackToFactories={onBackToFactories}
      />

      <div className="tab-panel">
        <h2 className="section-heading">Sensors</h2>

        {canManageSensors ? (
          <AddSensorForm onCreateSensor={createSensor} />
        ) : null}

        {sensors.length === 0 ? (
          <EmptyMessage
            title="No sensors"
            description={`${factory.name} has no registered sensors.`}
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
                title="No matching sensors"
                description={`No sensor ID at ${factory.name} matches "${sensorIdQuery}".`}
              />
            ) : (
              <SensorTable
                factoryId={factory.id}
                sensors={filteredSensors}
                onOpenSensor={onOpenSensor}
              />
            )}
          </>
        )}
      </div>
    </section>
  );
}
