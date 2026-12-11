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

      <aside className="sample-accounts-panel" aria-label="範例帳戶">
        <h2 className="section-heading">範例帳戶</h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">帳號</th>
                <th scope="col">密碼</th>
                <th scope="col">身分</th>
                <th scope="col">權限範圍</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="numeric">owner1</td>
                <td className="numeric">demo123</td>
                <td>廠區負責人</td>
                <td>管理 F-101（北港工廠）</td>
              </tr>
              <tr>
                <td className="numeric">owner2</td>
                <td className="numeric">demo123</td>
                <td>廠區負責人</td>
                <td>管理 F-102（台中組裝廠）</td>
              </tr>
              <tr>
                <td className="numeric">emp1</td>
                <td className="numeric">demo123</td>
                <td>員工</td>
                <td>隸屬 F-101（北港工廠）</td>
              </tr>
              <tr>
                <td className="numeric">emp2</td>
                <td className="numeric">demo123</td>
                <td>員工</td>
                <td>尚未隸屬工廠，可由負責人加入</td>
              </tr>
            </tbody>
          </table>
        </div>
      </aside>
    </section>
  );
}
