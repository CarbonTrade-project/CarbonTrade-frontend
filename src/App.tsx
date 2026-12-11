import { useMemo } from 'react';
import { createConfiguredFactoryQueryService } from './api/apiFactoryQueryService';
import { AppShell } from './components/AppShell';
import { AuthGate } from './components/AuthGate';
import { NotFoundMessage } from './components/QueryStateView';
import { toHashPath } from './controller/navigation';
import { useFactoryNavigation } from './controller/useFactoryNavigation';
import { AuthProvider } from './model/AuthContext';
import type { AuthService } from './model/authInterface';
import { QueryServiceProvider } from './model/QueryContext';
import type { FactoryQueryService } from './model/queryInterface';
import { defaultSampleAuthService } from './model/sampleAuthService';
import {
  createFailingQueryService,
  SECONDARY_SAMPLE_DATASET,
} from './model/sampleDataSource';
import { EmployeeListPage } from './pages/employee-list/EmployeeListPage';
import { ExchangeDetailsPage } from './pages/exchange-details/ExchangeDetailsPage';
import { FactoryListPage } from './pages/factory-list/FactoryListPage';
import { LoginPage } from './pages/login/LoginPage';
import { RegisterPage } from './pages/register/RegisterPage';
import { SaleRecordsPage } from './pages/sale-records/SaleRecordsPage';
import { SensorDetailsPage } from './pages/sensor-details/SensorDetailsPage';
import { SensorListPage } from './pages/sensor-list/SensorListPage';
import { SensorLogPage } from './pages/sensor-log/SensorLogPage';

export interface AppProps {
  readonly queryService?: FactoryQueryService;
  readonly authService?: AuthService;
}

function resolveDefaultQueryService(): FactoryQueryService {
  const params = new URLSearchParams(window.location.search);
  const datasetParam = params.get('dataset');

  if (datasetParam === 'secondary') {
    return createConfiguredFactoryQueryService({
      mode: 'mock',
      mockDataset: SECONDARY_SAMPLE_DATASET,
      sourceLabel: 'Sample data — Dataset B (Mock API)',
    });
  }

  if (datasetParam === 'error') {
    return createFailingQueryService();
  }

  return createConfiguredFactoryQueryService();
}

function AppContent() {
  const nav = useFactoryNavigation();
  const { route } = nav;

  return (
    <AppShell
      onGoHome={nav.goToFactoryList}
      onGoToLogin={() => nav.goToLogin()}
      onGoToRegister={() => nav.goToRegister()}
    >
      {route.page === 'factory-list' && (
        <FactoryListPage onSelectFactory={nav.selectFactory} />
      )}

      {route.page === 'login' && (
        <LoginPage
          returnTo={route.returnTo}
          onLoginSuccess={() => nav.navigateToReturnPath(route.returnTo)}
          onGoToRegister={(returnTo) => nav.goToRegister(returnTo)}
          onBackToFactories={nav.goToFactoryList}
        />
      )}

      {route.page === 'register' && (
        <RegisterPage
          returnTo={route.returnTo}
          onRegisterSuccess={() => nav.navigateToReturnPath(route.returnTo)}
          onGoToLogin={(returnTo) => nav.goToLogin(returnTo)}
          onBackToFactories={nav.goToFactoryList}
        />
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
        <AuthGate
          factoryId={route.factoryId}
          sectionLabel="sensor records"
          returnTo={toHashPath(route)}
          onGoToLogin={nav.goToLogin}
          onGoToRegister={nav.goToRegister}
          onBackToSales={() => nav.selectFactory(route.factoryId)}
        >
          <SensorListPage
            factoryId={route.factoryId}
            onBackToFactories={nav.goToFactoryList}
            onSelectTab={(tab) => nav.openFactoryTab(route.factoryId, tab)}
            onOpenSensor={(sensorId) =>
              nav.openSensorDetails(route.factoryId, sensorId)
            }
          />
        </AuthGate>
      )}

      {route.page === 'sensor-details' && (
        <AuthGate
          factoryId={route.factoryId}
          sectionLabel="sensor details"
          returnTo={toHashPath(route)}
          onGoToLogin={nav.goToLogin}
          onGoToRegister={nav.goToRegister}
          onBackToSales={() => nav.selectFactory(route.factoryId)}
        >
          <SensorDetailsPage
            factoryId={route.factoryId}
            sensorId={route.sensorId}
            onBackToSensors={() =>
              nav.openFactoryTab(route.factoryId, 'sensors')
            }
            onBackToFactories={nav.goToFactoryList}
            onOpenLog={() => nav.openSensorLog(route.factoryId, route.sensorId)}
          />
        </AuthGate>
      )}

      {route.page === 'sensor-log' && (
        <AuthGate
          factoryId={route.factoryId}
          sectionLabel="sensor logs"
          returnTo={toHashPath(route)}
          onGoToLogin={nav.goToLogin}
          onGoToRegister={nav.goToRegister}
          onBackToSales={() => nav.selectFactory(route.factoryId)}
        >
          <SensorLogPage
            factoryId={route.factoryId}
            sensorId={route.sensorId}
            onBackToSensorDetails={() =>
              nav.openSensorDetails(route.factoryId, route.sensorId)
            }
            onBackToSensors={() =>
              nav.openFactoryTab(route.factoryId, 'sensors')
            }
            onBackToFactories={nav.goToFactoryList}
          />
        </AuthGate>
      )}

      {route.page === 'employee-list' && (
        <AuthGate
          factoryId={route.factoryId}
          sectionLabel="employee records"
          returnTo={toHashPath(route)}
          onGoToLogin={nav.goToLogin}
          onGoToRegister={nav.goToRegister}
          onBackToSales={() => nav.selectFactory(route.factoryId)}
        >
          <EmployeeListPage
            factoryId={route.factoryId}
            onBackToFactories={nav.goToFactoryList}
            onSelectTab={(tab) => nav.openFactoryTab(route.factoryId, tab)}
          />
        </AuthGate>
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

export function App({ queryService, authService }: AppProps) {
  const activeService = useMemo(
    () => queryService ?? resolveDefaultQueryService(),
    [queryService],
  );
  const activeAuthService = authService ?? defaultSampleAuthService;

  return (
    <QueryServiceProvider service={activeService}>
      <AuthProvider service={activeAuthService}>
        <AppContent />
      </AuthProvider>
    </QueryServiceProvider>
  );
}

export default App;
