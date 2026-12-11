import type { ReactNode } from 'react';
import { toHashPath } from '../controller/navigation';
import { useAuth } from '../model/authContextDef';
import { canAccessFactoryInternalData } from '../model/authTypes';
import { LoadingMessage } from './QueryStateView';

export interface AuthGateProps {
  readonly factoryId: string;
  readonly sectionLabel: string;
  readonly returnTo: string;
  readonly onGoToLogin: (returnTo?: string) => void;
  readonly onGoToRegister: (returnTo?: string) => void;
  readonly onBackToSales: () => void;
  readonly children: ReactNode;
}

export function AuthGate({
  factoryId,
  sectionLabel,
  returnTo,
  onGoToLogin,
  onGoToRegister,
  onBackToSales,
  children,
}: AuthGateProps) {
  const { currentUser, isLoading } = useAuth();

  if (isLoading) {
    return (
      <section className="page-section">
        <LoadingMessage label="Checking session…" />
      </section>
    );
  }

  if (!currentUser) {
    const loginHref = toHashPath({ page: 'login', returnTo });
    const registerHref = toHashPath({ page: 'register', returnTo });
    const salesHref = toHashPath({ page: 'sale-records', factoryId });

    return (
      <section className="page-section" aria-labelledby="auth-gate-heading">
        <div className="breadcrumb-row">
          <a
            href={salesHref}
            className="back-link"
            onClick={(event) => {
              event.preventDefault();
              onBackToSales();
            }}
          >
            ← Back to sale records
          </a>
        </div>

        <div className="state-box auth-gate-box" role="region" aria-label="Sign in required">
          <p className="meta-label">Restricted section — Factory {factoryId}</p>
          <h1 id="auth-gate-heading" className="auth-gate-title">
            Sign in required to view {sectionLabel}
          </h1>
          <p className="state-description">
            Sensor telemetry and employee contact records require a Factory Owner
            or Employee account. Unauthenticated visitors can view basic carbon
            trading records and exchange details.
          </p>
          <div className="auth-gate-actions">
            <a
              href={loginHref}
              className="primary-link-button"
              onClick={(event) => {
                event.preventDefault();
                onGoToLogin(returnTo);
              }}
            >
              Sign in
            </a>
            <a
              href={registerHref}
              className="secondary-link-button"
              onClick={(event) => {
                event.preventDefault();
                onGoToRegister(returnTo);
              }}
            >
              Create account
            </a>
          </div>
        </div>
      </section>
    );
  }

  if (!canAccessFactoryInternalData(currentUser, factoryId)) {
    const salesHref = toHashPath({ page: 'sale-records', factoryId });

    return (
      <section className="page-section" aria-labelledby="auth-gate-heading">
        <div className="breadcrumb-row">
          <a
            href={salesHref}
            className="back-link"
            onClick={(event) => {
              event.preventDefault();
              onBackToSales();
            }}
          >
            ← Back to sale records
          </a>
        </div>

        <div
          className="state-box auth-gate-box"
          role="region"
          aria-label="Access restricted"
        >
          <p className="meta-label">Restricted section — Factory {factoryId}</p>
          <h1 id="auth-gate-heading" className="auth-gate-title">
            Access restricted for {sectionLabel}
          </h1>
          <p className="state-description">
            Only the Factory Owner or Employees assigned to Factory {factoryId}{' '}
            can view its {sectionLabel}. You can still view public carbon sale
            records for this factory.
          </p>
        </div>
      </section>
    );
  }

  return <>{children}</>;
}
