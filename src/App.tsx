import { useEffect, useMemo } from 'react';
import {
  HashRouter,
  Route,
  Routes,
  useLocation,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { createApiFactoryQueryService } from './api/apiFactoryQueryService';
import { createApiClient, createFetchTransport } from './api/apiClient';
import { createHttpAuthService } from './api/httpAuthService';
import { getApiBaseUrl } from './api/apiRoutes';
import { AppShell } from './components/AppShell';
import { AuthGate } from './components/AuthGate';
import { NotFoundMessage } from './components/QueryStateView';
import { useFactoryNavigation } from './controller/useFactoryNavigation';
import { AuthProvider } from './model/AuthContext';
import type { AuthService } from './model/authInterface';
import { QueryServiceProvider } from './model/QueryContext';
import type { FactoryQueryService } from './model/queryInterface';
import { createFailingQueryService } from './dev-api/failingQueryService';
import { createConfiguredFactoryQueryService } from './dev-api/createDevQueryService';
import {
  PAGINATION_SAMPLE_DATASET,
  SECONDARY_SAMPLE_DATASET,
} from './mocks/mockDatasets';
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

function createLiveQueryService(): FactoryQueryService {
  const client = createApiClient(
    createFetchTransport({ baseUrl: getApiBaseUrl() }),
  );
  return createApiFactoryQueryService(client, {
    sourceLabel: '正式 API',
    isSampleData: false,
  });
}

function resolveDefaultQueryService(): FactoryQueryService {
  if (!import.meta.env.DEV) return createLiveQueryService();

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

  if (datasetParam === 'mock') {
    return createConfiguredFactoryQueryService({ mode: 'mock' });
  }

  return createLiveQueryService();
}

function useRouteBindings() {
  const nav = useFactoryNavigation();
  const params = useParams();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  return {
    nav,
    factoryId: params.factoryId ?? '',
    sensorId: params.sensorId ?? '',
    exchangeId: params.exchangeId ?? '',
    returnTo: searchParams.get('returnTo') ?? undefined,
    returnPath: location.pathname + location.search,
    currentPath: location.pathname,
  };
}

function FactoryListRoute() {
  const { nav } = useRouteBindings();
  return <FactoryListPage onSelectFactory={nav.selectFactory} />;
}

function LoginRoute() {
  const { nav, returnTo } = useRouteBindings();
  return (
    <LoginPage
      returnTo={returnTo}
      onLoginSuccess={() => nav.navigateToReturnPath(returnTo)}
      onGoToRegister={nav.goToRegister}
      onBackToFactories={nav.goToFactoryList}
    />
  );
}

function RegisterRoute() {
  const { nav, returnTo } = useRouteBindings();
  return (
    <RegisterPage
      returnTo={returnTo}
      onRegisterSuccess={() => nav.navigateToReturnPath(returnTo)}
      onGoToLogin={nav.goToLogin}
      onBackToFactories={nav.goToFactoryList}
    />
  );
}

function SaleRecordsRoute() {
  const { nav, factoryId } = useRouteBindings();
  return (
    <SaleRecordsPage
      factoryId={factoryId}
      onBackToFactories={nav.goToFactoryList}
      onSelectTab={(tab) => nav.openFactoryTab(factoryId, tab)}
      onOpenExchange={(exchangeId) => nav.openExchangeDetails(factoryId, exchangeId)}
    />
  );
}

function ExchangeDetailsRoute() {
  const { nav, factoryId, exchangeId } = useRouteBindings();
  return (
    <ExchangeDetailsPage
      factoryId={factoryId}
      exchangeId={exchangeId}
      onBackToSales={() => nav.selectFactory(factoryId)}
    />
  );
}

function SensorListRoute() {
  const { nav, factoryId, returnPath } = useRouteBindings();
  return (
    <AuthGate
      factoryId={factoryId}
      sectionLabel="感測器紀錄"
      returnTo={returnPath}
      onGoToLogin={nav.goToLogin}
      onGoToRegister={nav.goToRegister}
      onBackToSales={() => nav.selectFactory(factoryId)}
    >
      <SensorListPage
        factoryId={factoryId}
        onBackToFactories={nav.goToFactoryList}
        onSelectTab={(tab) => nav.openFactoryTab(factoryId, tab)}
        onOpenSensor={(id) => nav.openSensorDetails(factoryId, id)}
      />
    </AuthGate>
  );
}

function SensorDetailsRoute() {
  const { nav, factoryId, sensorId, returnPath } = useRouteBindings();
  return (
    <AuthGate
      factoryId={factoryId}
      sectionLabel="感測器資訊"
      returnTo={returnPath}
      onGoToLogin={nav.goToLogin}
      onGoToRegister={nav.goToRegister}
      onBackToSales={() => nav.selectFactory(factoryId)}
    >
      <SensorDetailsPage
        factoryId={factoryId}
        sensorId={sensorId}
        onBackToSensors={() => nav.openFactoryTab(factoryId, 'sensors')}
        onBackToFactories={nav.goToFactoryList}
        onOpenLog={() => nav.openSensorLog(factoryId, sensorId)}
      />
    </AuthGate>
  );
}

function SensorLogRoute() {
  const { nav, factoryId, sensorId, returnPath } = useRouteBindings();
  return (
    <AuthGate
      factoryId={factoryId}
      sectionLabel="感測器日誌"
      returnTo={returnPath}
      onGoToLogin={nav.goToLogin}
      onGoToRegister={nav.goToRegister}
      onBackToSales={() => nav.selectFactory(factoryId)}
    >
      <SensorLogPage
        factoryId={factoryId}
        sensorId={sensorId}
        onBackToSensorDetails={() => nav.openSensorDetails(factoryId, sensorId)}
        onBackToSensors={() => nav.openFactoryTab(factoryId, 'sensors')}
        onBackToFactories={nav.goToFactoryList}
      />
    </AuthGate>
  );
}

function EmployeeListRoute() {
  const { nav, factoryId, returnPath } = useRouteBindings();
  return (
    <AuthGate
      factoryId={factoryId}
      sectionLabel="員工紀錄"
      returnTo={returnPath}
      onGoToLogin={nav.goToLogin}
      onGoToRegister={nav.goToRegister}
      onBackToSales={() => nav.selectFactory(factoryId)}
    >
      <EmployeeListPage
        factoryId={factoryId}
        onBackToFactories={nav.goToFactoryList}
        onSelectTab={(tab) => nav.openFactoryTab(factoryId, tab)}
      />
    </AuthGate>
  );
}

function NotFoundRoute() {
  const { nav, currentPath } = useRouteBindings();
  return (
    <section className="page-section">
      <NotFoundMessage
        message={`找不到頁面「${currentPath}」。`}
        backLink={{ label: '返回工廠列表', href: '#/', onClick: nav.goToFactoryList }}
      />
    </section>
  );
}

function AppContent() {
  const nav = useFactoryNavigation();
  const { goToFactoryList } = nav;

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
      <Routes>
        <Route path="/" element={<FactoryListRoute />} />
        <Route path="/login" element={<LoginRoute />} />
        <Route path="/register" element={<RegisterRoute />} />
        <Route path="/factories/:factoryId" element={<SaleRecordsRoute />} />
        <Route path="/factories/:factoryId/sales" element={<SaleRecordsRoute />} />
        <Route path="/factories/:factoryId/exchanges/:exchangeId" element={<ExchangeDetailsRoute />} />
        <Route path="/factories/:factoryId/sensors" element={<SensorListRoute />} />
        <Route path="/factories/:factoryId/sensors/:sensorId" element={<SensorDetailsRoute />} />
        <Route path="/factories/:factoryId/sensors/:sensorId/log" element={<SensorLogRoute />} />
        <Route path="/factories/:factoryId/employees" element={<EmployeeListRoute />} />
        <Route path="*" element={<NotFoundRoute />} />
      </Routes>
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
    <HashRouter>
      <QueryServiceProvider service={activeService}>
        <AuthProvider service={activeAuthService}>
          <AppContent />
        </AuthProvider>
      </QueryServiceProvider>
    </HashRouter>
  );
}

export default App;
