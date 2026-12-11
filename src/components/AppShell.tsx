import type { ReactNode } from 'react';
import { useAuth } from '../model/authContextDef';
import { useQueryService } from '../model/queryServiceContext';

export interface AppShellProps {
  readonly onGoHome: () => void;
  readonly onGoToLogin: () => void;
  readonly onGoToRegister: () => void;
  readonly children: ReactNode;
}

export function AppShell({
  onGoHome,
  onGoToLogin,
  onGoToRegister,
  children,
}: AppShellProps) {
  const queryService = useQueryService();
  const { currentUser, logout } = useAuth();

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
            <span className="app-brand-subtitle">Factory Carbon Query</span>
          </div>

          <div className="app-header-right">
            {queryService.isSampleData && (
              <div
                className="sample-data-badge"
                role="status"
                aria-label="Data source status"
              >
                {queryService.sourceLabel}
              </div>
            )}

            <nav className="auth-nav" aria-label="Account navigation">
              {currentUser ? (
                <div className="auth-user-bar" data-testid="auth-user-bar">
                  <span className="auth-user-name">
                    {currentUser.displayName}
                  </span>
                  <span className="auth-role-tag">
                    {currentUser.role === 'owner' ? 'Factory Owner' : 'Employee'}
                  </span>
                  <button
                    type="button"
                    className="auth-signout-button"
                    onClick={() => {
                      void logout();
                    }}
                  >
                    Sign out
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
                    Sign in
                  </a>
                  <a
                    href="#/register"
                    className="auth-nav-link auth-nav-link-primary"
                    onClick={(event) => {
                      event.preventDefault();
                      onGoToRegister();
                    }}
                  >
                    Create account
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
