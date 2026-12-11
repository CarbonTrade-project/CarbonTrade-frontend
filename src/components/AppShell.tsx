import type { ReactNode } from 'react';
import { useQueryService } from '../model/queryServiceContext';

export interface AppShellProps {
  readonly onGoHome: () => void;
  readonly children: ReactNode;
}

export function AppShell({ onGoHome, children }: AppShellProps) {
  const queryService = useQueryService();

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
          {queryService.isSampleData && (
            <div
              className="sample-data-badge"
              role="status"
              aria-label="Data source status"
            >
              {queryService.sourceLabel}
            </div>
          )}
        </div>
      </header>

      <main className="app-main">{children}</main>
    </div>
  );
}
