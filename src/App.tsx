import { useMemo } from 'react';
import { AppShell } from './components/AppShell';
import { NotFoundMessage } from './components/QueryStateView';
import { useFactoryNavigation } from './controller/useFactoryNavigation';
import { QueryServiceProvider } from './model/QueryContext';
import type { FactoryQueryService } from './model/queryInterface';
import {
  createFailingQueryService,
  createSampleQueryService,
  defaultSampleQueryService,
  SECONDARY_SAMPLE_DATASET,
} from './model/sampleDataSource';
import { EmployeeListPage } from './pages/employee-list/EmployeeListPage';
import { ExchangeDetailsPage } from './pages/exchange-details/ExchangeDetailsPage';
import { FactoryListPage } from './pages/factory-list/FactoryListPage';
import { SaleRecordsPage } from './pages/sale-records/SaleRecordsPage';
import { SensorDetailsPage } from './pages/sensor-details/SensorDetailsPage';
import { SensorListPage } from './pages/sensor-list/SensorListPage';
import { SensorLogPage } from './pages/sensor-log/SensorLogPage';

export interface AppProps {
  readonly queryService?: FactoryQueryService;
}

function resolveDefaultQueryService(): FactoryQueryService {
  const params = new URLSearchParams(window.location.search);
  const datasetParam = params.get('dataset');

  if (datasetParam === 'secondary') {
    return createSampleQueryService(SECONDARY_SAMPLE_DATASET, {
      sourceLabel: 'Sample data — Dataset B (read-only)',
    });
  }

  if (datasetParam === 'error') {
    return createFailingQueryService();
  }

  return defaultSampleQueryService;
}

function AppContent() {
  const nav = useFactoryNavigation();
  const { route } = nav;

  return (
    <AppShell onGoHome={nav.goToFactoryList}>
      {route.page === 'factory-list' && (
        <FactoryListPage onSelectFactory={nav.selectFactory} />
      )}

      {route.page === 'sale-records' && (
        <SaleRecordsPage
          factoryId={route.factoryId}
          onBackToFactories={nav.goToFactoryList}
          onSelectTab={(tab) => nav.openFactoryTab(route.factoryId, tab)}
          onOpenExchange={(exchangeId) =>
            nav.openExchangeDetails(route.factoryId, exchangeId)
          }
        />
      )}

      {route.page === 'exchange-details' && (
        <ExchangeDetailsPage
          factoryId={route.factoryId}
          exchangeId={route.exchangeId}
          onBackToSales={() => nav.selectFactory(route.factoryId)}
        />
      )}

      {route.page === 'sensor-list' && (
        <SensorListPage
          factoryId={route.factoryId}
          onBackToFactories={nav.goToFactoryList}
          onSelectTab={(tab) => nav.openFactoryTab(route.factoryId, tab)}
          onOpenSensor={(sensorId) =>
            nav.openSensorDetails(route.factoryId, sensorId)
          }
        />
      )}

      {route.page === 'sensor-details' && (
        <SensorDetailsPage
          factoryId={route.factoryId}
          sensorId={route.sensorId}
          onBackToSensors={() => nav.openFactoryTab(route.factoryId, 'sensors')}
          onBackToFactories={nav.goToFactoryList}
          onOpenLog={() => nav.openSensorLog(route.factoryId, route.sensorId)}
        />
      )}

      {route.page === 'sensor-log' && (
        <SensorLogPage
          factoryId={route.factoryId}
          sensorId={route.sensorId}
          onBackToSensorDetails={() =>
            nav.openSensorDetails(route.factoryId, route.sensorId)
          }
          onBackToSensors={() => nav.openFactoryTab(route.factoryId, 'sensors')}
          onBackToFactories={nav.goToFactoryList}
        />
      )}

      {route.page === 'employee-list' && (
        <EmployeeListPage
          factoryId={route.factoryId}
          onBackToFactories={nav.goToFactoryList}
          onSelectTab={(tab) => nav.openFactoryTab(route.factoryId, tab)}
        />
      )}

      {route.page === 'not-found' && (
        <section className="page-section">
          <NotFoundMessage
            message={`The requested page "${route.path}" does not exist.`}
            backLink={{
              label: 'Back to factory list',
              href: '#/',
              onClick: nav.goToFactoryList,
            }}
          />
        </section>
      )}
    </AppShell>
  );
}

export function App({ queryService }: AppProps) {
  const activeService = useMemo(
    () => queryService ?? resolveDefaultQueryService(),
    [queryService],
  );

  return (
    <QueryServiceProvider service={activeService}>
      <AppContent />
    </QueryServiceProvider>
  );
}

export default App;
