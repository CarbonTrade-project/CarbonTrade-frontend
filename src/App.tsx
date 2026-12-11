import { useEffect, useMemo } from 'react';
import { createConfiguredFactoryQueryService } from './api/apiFactoryQueryService';
import { createHttpAuthService } from './api/httpAuthService';
import { getApiBaseUrl } from './api/apiRoutes';
import { AppShell } from './components/AppShell';
import { AuthGate } from './components/AuthGate';
import { NotFoundMessage } from './components/QueryStateView';
import { toHashPath } from './controller/navigation';
import { useFactoryNavigation } from './controller/useFactoryNavigation';
import { AuthProvider } from './model/AuthContext';
import type { AuthService } from './model/authInterface';
import { QueryServiceProvider } from './model/QueryContext';
import type { FactoryQueryService } from './model/queryInterface';
import {
  createFailingQueryService,
  PAGINATION_SAMPLE_DATASET,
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
      sourceLabel: '範例資料 — 資料集 B（模擬 API）',
    });
  }

  if (datasetParam === 'large') {
    return createConfiguredFactoryQueryService({
      mode: 'mock',
      mockDataset: PAGINATION_SAMPLE_DATASET,
      sourceLabel: '大量分頁測試資料（模擬 API）',
    });
  }

  if (datasetParam === 'error') {
    return createFailingQueryService();
  }

  return createConfiguredFactoryQueryService();
}

function AppContent() {
  const nav = useFactoryNavigation();
  const { route, goToFactoryList } = nav;

  useEffect(() => {
    const returnToPublicPage = () => goToFactoryList();
    window.addEventListener('carbontrade:unauthorized', returnToPublicPage);
    window.addEventListener('carbontrade:remote-logout', returnToPublicPage);
    return () => {
      window.removeEventListener('carbontrade:unauthorized', returnToPublicPage);
      window.removeEventListener('carbontrade:remote-logout', returnToPublicPage);
    };
  }, [goToFactoryList]);

  return (
    <AppShell
      onGoHome={nav.goToFactoryList}
      onGoToMyFactory={nav.selectFactory}
      onGoToLogin={() => nav.goToLogin()}
      onGoToRegister={() => nav.goToRegister()}
      onLogout={nav.goToFactoryList}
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
          sectionLabel="感測器紀錄"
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
          sectionLabel="感測器資訊"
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
          sectionLabel="感測器日誌"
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
          sectionLabel="員工紀錄"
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
              message={`找不到頁面「${route.path}」。`}
            backLink={{
              label: '返回工廠列表',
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
  const activeAuthService = useMemo(
    () => authService ?? createHttpAuthService(getApiBaseUrl()),
    [authService],
  );

  return (
    <QueryServiceProvider service={activeService}>
      <AuthProvider service={activeAuthService}>
        <AppContent />
      </AuthProvider>
    </QueryServiceProvider>
  );
}

export default App;
