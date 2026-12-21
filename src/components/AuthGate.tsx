import type { ReactNode } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useAuth } from '../model/authContextDef';
import {
  canAccessFactoryInternalData,
  isDevAuthBypassEnabled,
} from '../model/authTypes';
import { LoadingMessage } from './QueryStateView';

export interface AuthGateProps {
  readonly sectionLabel: string;
  readonly children: ReactNode;
}

export function AuthGate({ sectionLabel, children }: AuthGateProps) {
  const { factoryId = '' } = useParams();
  const location = useLocation();
  const returnTo = location.pathname + location.search;
  const { currentUser, isLoading } = useAuth();

  if (isDevAuthBypassEnabled()) {
    return <>{children}</>;
  }

  if (isLoading) {
    return (
      <section className="page-section">
        <LoadingMessage label="正在確認登入狀態…" />
      </section>
    );
  }

  if (!currentUser) {
    const loginHref = `/login?returnTo=${encodeURIComponent(returnTo)}`;
    const registerHref = `/register?returnTo=${encodeURIComponent(returnTo)}`;
    const salesHref = `/factories/${encodeURIComponent(factoryId)}/sales`;

    return (
      <section className="page-section" aria-labelledby="auth-gate-heading">
        <div className="breadcrumb-row">
          <Link to={salesHref} className="back-link">
            ← 返回交易紀錄
          </Link>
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
            <Link to={loginHref} className="primary-link-button">
              登入
            </Link>
            <Link to={registerHref} className="secondary-link-button">
              建立帳戶
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (!canAccessFactoryInternalData(currentUser, factoryId)) {
    const salesHref = `/factories/${encodeURIComponent(factoryId)}/sales`;

    return (
      <section className="page-section" aria-labelledby="auth-gate-heading">
        <div className="breadcrumb-row">
          <Link to={salesHref} className="back-link">
            ← 返回交易紀錄
          </Link>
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
