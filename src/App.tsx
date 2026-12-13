import { useEffect, useMemo } from 'react';
import {
  HashRouter,
  Route,
  Routes,
  useNavigate,
} from 'react-router-dom';
import { createApiFactoryQueryService } from './api/apiFactoryQueryService';
import { createApiClient, createFetchTransport } from './api/apiClient';
import { createHttpAuthService } from './api/httpAuthService';
import { getApiBaseUrl } from './api/apiRoutes';
import { AppShell } from './components/AppShell';
import { AuthGate } from './components/AuthGate';
import { ROUTES } from './controller/navigation';
import { AuthProvider } from './model/AuthContext';
import type { AuthService } from './model/authInterface';
import { QueryServiceProvider } from './model/QueryContext';
import type { FactoryQueryService } from './model/queryInterface';
import { createFailingQueryService } from './dev-api/failingQueryService';
import { createConfiguredFactoryQueryService } from './dev-api/createDevQueryService';
import { createSampleAuthService } from './dev-api/sampleAuthService';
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
import { NotFoundPage } from './pages/not-found/NotFoundPage';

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

function isSampleAuthRoute(): boolean {
  if (!import.meta.env.DEV) return false;
  const dataset = new URLSearchParams(window.location.search).get('dataset');
  return ['mock', 'secondary', 'large', 'error'].includes(dataset ?? '');
}

function AppContent() {
  const navigate = useNavigate();

  useEffect(() => {
    const returnToPublicPage = () => navigate(ROUTES.factoryList);
    window.addEventListener('carbontrade:unauthorized', returnToPublicPage);
    window.addEventListener('carbontrade:remote-logout', returnToPublicPage);
    return () => {
      window.removeEventListener('carbontrade:unauthorized', returnToPublicPage);
      window.removeEventListener('carbontrade:remote-logout', returnToPublicPage);
    };
  }, [navigate]);

  return (
    <AppShell>
      <Routes>
        <Route path={ROUTES.factoryList} element={<FactoryListPage />} />
        <Route path={ROUTES.login} element={<LoginPage />} />
        <Route path={ROUTES.register} element={<RegisterPage />} />
        <Route path="/factories/:factoryId" element={<SaleRecordsPage />} />
        <Route path="/factories/:factoryId/sales" element={<SaleRecordsPage />} />
        <Route path="/factories/:factoryId/exchanges/:exchangeId" element={<ExchangeDetailsPage />} />
        <Route path="/factories/:factoryId/sensors" element={<AuthGate sectionLabel="感測器紀錄"><SensorListPage /></AuthGate>} />
        <Route path="/factories/:factoryId/sensors/:sensorId" element={<AuthGate sectionLabel="感測器資訊"><SensorDetailsPage /></AuthGate>} />
        <Route path="/factories/:factoryId/sensors/:sensorId/log" element={<AuthGate sectionLabel="感測器日誌"><SensorLogPage /></AuthGate>} />
        <Route path="/factories/:factoryId/employees" element={<AuthGate sectionLabel="員工紀錄"><EmployeeListPage /></AuthGate>} />
        <Route path="*" element={<NotFoundPage />} />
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
    () => authService ?? (isSampleAuthRoute()
      ? createSampleAuthService()
      : createHttpAuthService(getApiBaseUrl())),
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
