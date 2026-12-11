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
        <LoadingMessage label="正在確認登入狀態…" />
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
            ← 返回交易紀錄
          </a>
        </div>

        <div className="state-box auth-gate-box" role="region" aria-label="需要登入">
          <p className="meta-label">受限區域 — 工廠 {factoryId}</p>
          <h1 id="auth-gate-heading" className="auth-gate-title">
            登入後才能查看{sectionLabel}
          </h1>
          <p className="state-description">
            感測器資料與員工聯絡資訊僅限廠區負責人或員工帳戶查看。未登入的訪客仍可查看碳交易紀錄與交易所資訊。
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
              登入
            </a>
            <a
              href={registerHref}
              className="secondary-link-button"
              onClick={(event) => {
                event.preventDefault();
                onGoToRegister(returnTo);
              }}
            >
              建立帳戶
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
            ← 返回交易紀錄
          </a>
        </div>

        <div
          className="state-box auth-gate-box"
          role="region"
          aria-label="無權限存取"
        >
          <p className="meta-label">受限區域 — 工廠 {factoryId}</p>
          <h1 id="auth-gate-heading" className="auth-gate-title">
            無權查看{sectionLabel}
          </h1>
          <p className="state-description">
            只有工廠 {factoryId} 的負責人或所屬員工可以查看{sectionLabel}。你仍可查看此工廠公開的碳交易紀錄。
          </p>
        </div>
      </section>
    );
  }

  return <>{children}</>;
}
