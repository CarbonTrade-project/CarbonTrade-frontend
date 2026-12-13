import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ROUTES } from '../../controller/navigation';
import { useLoginController } from './useLoginController';

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = searchParams.get('returnTo');
  const returnPath = returnTo?.startsWith('/') ? returnTo : ROUTES.factoryList;
  const {
    username,
    password,
    error,
    isSubmitting,
    setUsername,
    setPassword,
    submit,
  } = useLoginController(() => navigate(returnPath));

  const registerHref = returnTo
    ? `${ROUTES.register}?returnTo=${encodeURIComponent(returnTo)}`
    : ROUTES.register;
  const isSampleAuthRoute = import.meta.env.DEV
    && ['mock', 'secondary', 'large', 'error'].includes(
      new URLSearchParams(window.location.search).get('dataset') ?? '',
    );

  return (
    <section className="page-section auth-page" aria-labelledby="login-heading">
      <div className="breadcrumb-row">
        <Link to={ROUTES.factoryList} className="back-link">
          ← 返回工廠列表
        </Link>
      </div>

      <header className="page-header">
        <p className="meta-label">帳戶登入</p>
        <h1 id="login-heading" className="page-title">
          登入
        </h1>
        <p className="page-lead">
          以廠區負責人或員工身分登入，即可查看感測器資料、日誌與工廠員工聯絡資訊。
        </p>
        {isSampleAuthRoute && (
          <p className="state-box">
            本機測試帳號：owner1、owner2、emp1、emp2；密碼皆為 demo123。
          </p>
        )}
      </header>

      <form
        className="auth-form"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
        noValidate
      >
        {error && (
          <div className="state-box state-error" role="alert">
            <p className="state-title">登入失敗</p>
            <p className="state-description">{error}</p>
          </div>
        )}

        <div className="form-field">
          <label htmlFor="login-username" className="meta-label">
            帳號
          </label>
          <input
            id="login-username"
            type="text"
            className="form-input"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="login-password" className="meta-label">
            密碼
          </label>
          <input
            id="login-password"
            type="password"
            className="form-input"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="primary-button"
            disabled={isSubmitting}
          >
            {isSubmitting ? '登入中…' : '登入'}
          </button>
          <Link to={registerHref} className="secondary-link-button">
            建立帳戶
          </Link>
        </div>
      </form>

    </section>
  );
}
