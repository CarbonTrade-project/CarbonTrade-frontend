import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApiClient } from '../api/apiClientContext';
import { getAccessToken } from '../api/authTokenStorage';
import { getFactoryById } from '../api/endpoints/factory.api';
import { formatQuantity } from '../controller/formatters';
import { ROUTES } from '../controller/navigation';
import { useAsyncQuery } from '../controller/useAsyncQuery';
import { useAuth } from '../model/authContextDef';
import { canAccessFactoryInternalData } from '../model/authTypes';
import type { FactorySummary } from '../model/types';

const LAST_FACTORY_STORAGE_KEY = 'carbontrade.last_factory_id';

const HEADER_FACTORY_TABS = [
  { id: 'sales', label: '交易紀錄' },
  { id: 'sensors', label: '感測器' },
  { id: 'employees', label: '員工' },
  { id: 'anomalies', label: '異常' },
] as const;

function parseRouteFactory(pathname: string): {
  readonly factoryId?: string;
  readonly tab?: string;
} {
  const match = /^\/factories\/([^/]+)(?:\/([^/]+))?/.exec(pathname);
  if (!match) return {};
  return {
    factoryId: decodeURIComponent(match[1]),
    tab: match[2] ?? 'sales',
  };
}

function getLastFactoryId(): string | undefined {
  try {
    return window.sessionStorage.getItem(LAST_FACTORY_STORAGE_KEY) || undefined;
  } catch {
    return undefined;
  }
}

export function AppShell({ children }: { readonly children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const client = useApiClient();
  const { currentUser, isLoading, logout } = useAuth();
  const [factoryRefreshTick, setFactoryRefreshTick] = useState(0);

  useEffect(() => {
    const handleFactoryUpdated = () => setFactoryRefreshTick((tick) => tick + 1);
    window.addEventListener('carbontrade:factory-updated', handleFactoryUpdated);
    return () =>
      window.removeEventListener('carbontrade:factory-updated', handleFactoryUpdated);
  }, []);

  const myFactoryId = currentUser
    ? currentUser.role === 'owner'
      ? currentUser.ownedFactoryIds[0]
      : currentUser.assignedFactoryIds[0]
    : undefined;

  const routeFactory = parseRouteFactory(location.pathname);

  useEffect(() => {
    if (!routeFactory.factoryId) return;
    try {
      window.sessionStorage.setItem(LAST_FACTORY_STORAGE_KEY, routeFactory.factoryId);
    } catch {
      // Ignore storage errors.
    }
  }, [routeFactory.factoryId]);

  const activeFactoryId =
    routeFactory.factoryId ?? myFactoryId ?? getLastFactoryId();
  const hasStoredToken = Boolean(getAccessToken());
  const isAuthenticated = hasStoredToken && Boolean(currentUser);
  const showFactoryInHeader =
    !isLoading
    && isAuthenticated
    && Boolean(activeFactoryId)
    && canAccessFactoryInternalData(currentUser, activeFactoryId ?? '');
  const showHeaderTabs = showFactoryInHeader;

  const factoryQuery = useAsyncQuery<FactorySummary | null>(
    client,
    showFactoryInHeader && activeFactoryId
      ? `header-factory:${activeFactoryId}:${factoryRefreshTick}`
      : 'header-factory:none',
    async () => {
      if (!showFactoryInHeader || !activeFactoryId) {
        return { status: 'ready', data: null };
      }
      const factory = await getFactoryById(client, activeFactoryId);
      return { status: 'ready', data: factory };
    },
  );

  const activeFactory =
    factoryQuery.status === 'ready' ? factoryQuery.data : null;

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <div className="app-header-left">
            {showFactoryInHeader && activeFactoryId ? (
              <Link
                to={ROUTES.factoryList}
                className="header-factory-info"
                title="返回工廠列表"
              >
                <div className="header-factory-identity">
                  {activeFactory ? (
                    <span className="header-factory-name">
                      {activeFactory.name}
                    </span>
                  ) : (
                    <span className="skeleton-bar header-skeleton-name" />
                  )}
                  <span className="header-factory-id numeric">
                    {activeFactoryId}
                  </span>
                </div>
                <div className="header-factory-balance">
                  <span className="header-balance-label">碳權餘額</span>
                  {activeFactory ? (
                    <span
                      className="header-balance-value numeric"
                      data-testid="factory-carbon-balance"
                    >
                      {formatQuantity(activeFactory.carbonBalance)}
                    </span>
                  ) : (
                    <span className="skeleton-bar header-skeleton-balance" />
                  )}
                </div>
              </Link>
            ) : (
              <div className="app-brand">
                <Link to={ROUTES.factoryList} className="app-brand-link">
                  CarbonTrade
                </Link>
                <span className="app-brand-subtitle">工廠碳排查詢</span>
              </div>
            )}

            {showHeaderTabs && activeFactoryId ? (
              <nav className="header-factory-nav" aria-label="工廠功能導覽">
                {HEADER_FACTORY_TABS.map((tab) => {
                  const href = `/factories/${encodeURIComponent(activeFactoryId)}/${tab.id}`;
                  const isActive =
                    routeFactory.factoryId === activeFactoryId
                    && routeFactory.tab === tab.id;
                  return (
                    <Link
                      key={tab.id}
                      to={href}
                      className={`header-factory-tab${isActive ? ' is-active' : ''}`}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      {tab.label}
                    </Link>
                  );
                })}
              </nav>
            ) : null}
          </div>

          <div className="app-header-right">
            {!isLoading ? (
              <nav className="auth-nav" aria-label="帳戶導覽">
                {currentUser ? (
                  <div className="auth-user-bar" data-testid="auth-user-bar">
                    <Link
                      to={ROUTES.profile}
                      className={`auth-profile-trigger${location.pathname === ROUTES.profile ? ' is-active' : ''}`}
                      title="個人與工廠資訊設定"
                    >
                      <span className="auth-user-name">
                        {currentUser.displayName}
                      </span>
                      <span className="auth-role-tag">
                        {currentUser.role === 'owner' ? '廠區負責人' : '員工'}
                      </span>
                    </Link>
                    <button
                      type="button"
                      className="auth-signout-button"
                      onClick={() => {
                        try {
                          window.sessionStorage.removeItem(LAST_FACTORY_STORAGE_KEY);
                        } catch {
                          // Ignore storage errors.
                        }
                        void logout().catch(() => undefined).finally(() => navigate(ROUTES.factoryList));
                      }}
                    >
                      登出
                    </button>
                  </div>
                ) : (
                  <div className="auth-guest-links">
                    <Link to={ROUTES.login} className="auth-nav-link">
                      登入
                    </Link>
                    <Link to={ROUTES.register} className="auth-nav-link auth-nav-link-primary">
                      建立帳戶
                    </Link>
                  </div>
                )}
              </nav>
            ) : null}
          </div>
        </div>
      </header>

      <main className="app-main">{children}</main>
    </div>
  );
}
