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
          ← Back to factory list
        </a>
      </div>

      <header className="page-header">
        <p className="meta-label">Account access</p>
        <h1 id="login-heading" className="page-title">
          Sign in
        </h1>
        <p className="page-lead">
          Sign in as a Factory Owner or Employee to view sensor telemetry,
          sensor logs, and factory employee contact records.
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
            <p className="state-title">Sign in failed</p>
            <p className="state-description">{error}</p>
          </div>
        )}

        <div className="form-field">
          <label htmlFor="login-username" className="meta-label">
            Username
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
            Password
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
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </button>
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
      </form>

      <aside className="sample-accounts-panel" aria-label="Sample accounts">
        <h2 className="section-heading">Sample accounts</h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Username</th>
                <th scope="col">Password</th>
                <th scope="col">Role</th>
                <th scope="col">Scope</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="numeric">owner1</td>
                <td className="numeric">demo123</td>
                <td>Factory Owner</td>
                <td>Owns F-101 (North Harbor Plant)</td>
              </tr>
              <tr>
                <td className="numeric">owner2</td>
                <td className="numeric">demo123</td>
                <td>Factory Owner</td>
                <td>Owns F-102 (Taichung Assembly Plant)</td>
              </tr>
              <tr>
                <td className="numeric">emp1</td>
                <td className="numeric">demo123</td>
                <td>Employee</td>
                <td>Assigned to F-101 (North Harbor Plant)</td>
              </tr>
              <tr>
                <td className="numeric">emp2</td>
                <td className="numeric">demo123</td>
                <td>Employee</td>
                <td>Unassigned (available for owner assignment)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </aside>
    </section>
  );
}
