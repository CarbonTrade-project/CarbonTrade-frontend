import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import {
  HashRouter,
  Route,
  Routes,
  useLocation,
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
import { FactoryAnomaliesPage } from './pages/factory-activity/FactoryAnomaliesPage';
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

function PreserveScrollPosition() {
  const location = useLocation();
  const currentKeyRef = useRef(location.key);
  const positionsRef = useRef(new Map<string, number>());
  const pendingRestoreRef = useRef<number | null>(null);
  const restoreRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    const rememberPosition = () => {
      const pendingY = pendingRestoreRef.current;
      if (pendingY !== null) {
        if (window.scrollY >= pendingY) {
          pendingRestoreRef.current = null;
          positionsRef.current.set(currentKeyRef.current, window.scrollY);
        }
        return;
      }
      positionsRef.current.set(currentKeyRef.current, window.scrollY);
    };
    const cancelPendingRestore = () => {
      pendingRestoreRef.current = null;
      positionsRef.current.set(currentKeyRef.current, window.scrollY);
    };
    window.addEventListener('scroll', rememberPosition, { passive: true });
    window.addEventListener('wheel', cancelPendingRestore, { passive: true });
    window.addEventListener('touchstart', cancelPendingRestore, { passive: true });
    window.addEventListener('keydown', cancelPendingRestore);
    const restoreWhenContentResizes = () => restoreRef.current();
    const observer = typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(restoreWhenContentResizes);
    observer?.observe(document.documentElement);
    window.addEventListener('resize', restoreWhenContentResizes);
    restoreRef.current = () => {
      const targetY = pendingRestoreRef.current;
      if (targetY === null) return;
      const maxScrollY = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      if (maxScrollY < targetY) return;
      if (window.scrollY !== targetY) window.scrollTo(0, targetY);
      pendingRestoreRef.current = null;
      positionsRef.current.set(currentKeyRef.current, targetY);
    };
    return () => {
      window.removeEventListener('scroll', rememberPosition);
      window.removeEventListener('wheel', cancelPendingRestore);
      window.removeEventListener('touchstart', cancelPendingRestore);
      window.removeEventListener('keydown', cancelPendingRestore);
      window.removeEventListener('resize', restoreWhenContentResizes);
      observer?.disconnect();
    };
  }, []);

  useLayoutEffect(() => {
    const previousKey = currentKeyRef.current;
    const previousY = positionsRef.current.get(previousKey) ?? window.scrollY;
    positionsRef.current.set(previousKey, previousY);

    const nextY = positionsRef.current.get(location.key) ?? previousY;
    currentKeyRef.current = location.key;
    positionsRef.current.set(location.key, nextY);
    pendingRestoreRef.current = nextY;

    const frame = window.requestAnimationFrame(() => restoreRef.current());
    return () => window.cancelAnimationFrame(frame);
  }, [location.key]);

  return null;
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
    <>
      <PreserveScrollPosition />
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
        <Route path="/factories/:factoryId/anomalies" element={<AuthGate sectionLabel="工廠異常"><FactoryAnomaliesPage /></AuthGate>} />
        <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AppShell>
    </>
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
