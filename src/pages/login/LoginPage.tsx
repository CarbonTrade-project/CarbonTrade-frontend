import { toHashPath } from '../../controller/navigation';
import { useLoginController } from './useLoginController';

export interface LoginPageProps {
  readonly returnTo?: string;
  readonly onLoginSuccess: () => void;
  readonly onGoToRegister: (returnTo?: string) => void;
  readonly onBackToFactories: () => void;
}

export function LoginPage({
  returnTo,
  onLoginSuccess,
  onGoToRegister,
  onBackToFactories,
}: LoginPageProps) {
  const {
    username,
    password,
    error,
    isSubmitting,
    setUsername,
    setPassword,
    submit,
  } = useLoginController(onLoginSuccess);

  const registerHref = toHashPath(
    returnTo ? { page: 'register', returnTo } : { page: 'register' },
  );

  return (
    <section className="page-section auth-page" aria-labelledby="login-heading">
      <div className="breadcrumb-row">
        <a
          href="#/"
          className="back-link"
          onClick={(event) => {
            event.preventDefault();
            onBackToFactories();
          }}
        >
          ← 返回工廠列表
        </a>
      </div>

      <header className="page-header">
        <p className="meta-label">帳戶登入</p>
        <h1 id="login-heading" className="page-title">
          登入
        </h1>
        <p className="page-lead">
          以廠區負責人或員工身分登入，即可查看感測器資料、日誌與工廠員工聯絡資訊。
        </p>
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
      </form>

    </section>
  );
}
