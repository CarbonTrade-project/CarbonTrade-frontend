import type { ReactNode } from 'react';
import { useAuth } from '../model/authContextDef';
import { useQueryService } from '../model/queryServiceContext';

export interface AppShellProps {
  readonly onGoHome: () => void;
  readonly onGoToMyFactory: (factoryId: string) => void;
  readonly onGoToLogin: () => void;
  readonly onGoToRegister: () => void;
  readonly onLogout: () => void;
  readonly children: ReactNode;
}

export function AppShell({
  onGoHome,
  onGoToMyFactory,
  onGoToLogin,
  onGoToRegister,
  onLogout,
  children,
}: AppShellProps) {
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
            <a
              href="#/"
              className="app-brand-link"
              onClick={(event) => {
                event.preventDefault();
                onGoHome();
              }}
            >
              CarbonTrade
            </a>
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
                    <a
                      href={`#/factories/${encodeURIComponent(myFactoryId)}/sales`}
                      className="auth-nav-link"
                      onClick={(event) => {
                        event.preventDefault();
                        onGoToMyFactory(myFactoryId);
                      }}
                    >
                      我的工廠
                    </a>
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
                      void logout().catch(() => undefined).finally(onLogout);
                    }}
                  >
                    登出
                  </button>
                </div>
              ) : (
                <div className="auth-guest-links">
                  <a
                    href="#/login"
                    className="auth-nav-link"
                    onClick={(event) => {
                      event.preventDefault();
                      onGoToLogin();
                    }}
                  >
                    登入
                  </a>
                  <a
                    href="#/register"
                    className="auth-nav-link auth-nav-link-primary"
                    onClick={(event) => {
                      event.preventDefault();
                      onGoToRegister();
                    }}
                  >
                    建立帳戶
                  </a>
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
