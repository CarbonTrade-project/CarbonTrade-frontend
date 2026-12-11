import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '../controller/navigation';
import { useAuth } from '../model/authContextDef';
import { useQueryService } from '../model/queryServiceContext';

export function AppShell({ children }: { readonly children: ReactNode }) {
  const navigate = useNavigate();
  const queryService = useQueryService();
  const { currentUser, logout } = useAuth();
  const myFactoryId = currentUser
    ? currentUser.role === 'owner'
      ? currentUser.ownedFactoryIds[0]
      : currentUser.assignedFactoryIds[0]
    : undefined;

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <div className="app-brand">
            <Link to={ROUTES.factoryList} className="app-brand-link">
              CarbonTrade
            </Link>
            <span className="app-brand-subtitle">工廠碳排查詢</span>
          </div>

          <div className="app-header-right">
            {queryService.isSampleData && (
              <div
                className="sample-data-badge"
                role="status"
                aria-label="資料來源狀態"
              >
                {queryService.sourceLabel}
              </div>
            )}

            <nav className="auth-nav" aria-label="帳戶導覽">
              {currentUser ? (
                <div className="auth-user-bar" data-testid="auth-user-bar">
                  {myFactoryId ? (
                    <Link to={`/factories/${encodeURIComponent(myFactoryId)}/sales`} className="auth-nav-link">
                      我的工廠
                    </Link>
                  ) : null}
                  <span className="auth-user-name">
                    {currentUser.displayName}
                  </span>
                  <span className="auth-role-tag">
                    {currentUser.role === 'owner' ? '廠區負責人' : '員工'}
                  </span>
                  <button
                    type="button"
                    className="auth-signout-button"
                    onClick={() => {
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
          </div>
        </div>
      </header>

      <main className="app-main">{children}</main>
    </div>
  );
}
