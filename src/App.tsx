import { useEffect, useMemo } from 'react';
import {
  HashRouter,
  Route,
  Routes,
  useNavigate,
} from 'react-router-dom';
import { getApiBaseUrl } from './api/apiRoutes';
import { AppShell } from './components/AppShell';
import { AuthGate } from './components/AuthGate';
import { ROUTES } from './controller/navigation';
import { AuthProvider } from './model/AuthContext';
import type { AuthService } from './model/authInterface';
import { QueryServiceProvider } from './model/QueryContext';
import type { FactoryQueryService } from './model/queryInterface';
import { createRootScope } from './scopes/root.scope';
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

interface AppContentProps {
  readonly showSampleAccounts: boolean;
}

function AppContent({ showSampleAccounts }: AppContentProps) {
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
        <Route
          path={ROUTES.login}
          element={<LoginPage showSampleAccounts={showSampleAccounts} />}
        />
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
  const rootScope = useMemo(
    () => createRootScope({
      isDevelopment: import.meta.env.DEV,
      dataset: new URLSearchParams(window.location.search).get('dataset'),
      apiBaseUrl: getApiBaseUrl(),
      queryService,
      authService,
    }),
    [queryService, authService],
  );

  return (
    <HashRouter>
      <QueryServiceProvider service={rootScope.queryService}>
        <AuthProvider service={rootScope.authService}>
          <AppContent showSampleAccounts={rootScope.showSampleAccounts} />
        </AuthProvider>
      </QueryServiceProvider>
    </HashRouter>
  );
}

export default App;
