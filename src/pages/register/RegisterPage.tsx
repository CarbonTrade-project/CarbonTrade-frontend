import { toHashPath } from '../../controller/navigation';
import type { UserRole } from '../../model/authTypes';
import { useRegisterController } from './useRegisterController';

export interface RegisterPageProps {
  readonly returnTo?: string;
  readonly onRegisterSuccess: () => void;
  readonly onGoToLogin: (returnTo?: string) => void;
  readonly onBackToFactories: () => void;
}

export function RegisterPage({
  returnTo,
  onRegisterSuccess,
  onGoToLogin,
  onBackToFactories,
}: RegisterPageProps) {
  const {
    username,
    displayName,
    password,
    role,
    ownedFactoryId,
    jobTitle,
    telephone,
    factories,
    error,
    isSubmitting,
    setUsername,
    setDisplayName,
    setPassword,
    setRole,
    setOwnedFactoryId,
    setJobTitle,
    setTelephone,
    submit,
  } = useRegisterController(onRegisterSuccess);

  const loginHref = toHashPath(
    returnTo ? { page: 'login', returnTo } : { page: 'login' },
  );

  return (
    <section
      className="page-section auth-page"
      aria-labelledby="register-heading"
    >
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
        <p className="meta-label">Account registration</p>
        <h1 id="register-heading" className="page-title">
          Create account
        </h1>
        <p className="page-lead">
          Register as a Factory Owner to manage employees at your factory, or as
          an Employee so a Factory Owner can add you to their factory roster.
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
            <p className="state-title">Registration failed</p>
            <p className="state-description">{error}</p>
          </div>
        )}

        <fieldset className="form-fieldset">
          <legend className="meta-label">Account role</legend>
          <div className="role-options">
            <label className="role-option">
              <input
                type="radio"
                name="role"
                value="owner"
                checked={role === 'owner'}
                onChange={() => setRole('owner' satisfies UserRole)}
              />
              <span>
                <strong>Factory Owner</strong> — Can add registered employees to
                their own factory.
              </span>
            </label>
            <label className="role-option">
              <input
                type="radio"
                name="role"
                value="employee"
                checked={role === 'employee'}
                onChange={() => setRole('employee' satisfies UserRole)}
              />
              <span>
                <strong>Employee</strong> — Can view sensor and employee records
                and be assigned to a factory by its owner.
              </span>
            </label>
          </div>
        </fieldset>

        <div className="form-field">
          <label htmlFor="register-username" className="meta-label">
            Username
          </label>
          <input
            id="register-username"
            type="text"
            className="form-input"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="register-display-name" className="meta-label">
            Display name
          </label>
          <input
            id="register-display-name"
            type="text"
            className="form-input"
            autoComplete="name"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="register-password" className="meta-label">
            Password
          </label>
          <input
            id="register-password"
            type="password"
            className="form-input"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>

        {role === 'owner' ? (
          <div className="form-field">
            <label htmlFor="register-factory" className="meta-label">
              Owned factory
            </label>
            <select
              id="register-factory"
              className="filter-select"
              value={ownedFactoryId}
              onChange={(event) => setOwnedFactoryId(event.target.value)}
            >
              {factories.map((factory) => (
                <option key={factory.id} value={factory.id}>
                  {factory.name} ({factory.id})
                </option>
              ))}
            </select>
          </div>
        ) : (
          <>
            <div className="form-field">
              <label htmlFor="register-job-title" className="meta-label">
                Job title
              </label>
              <input
                id="register-job-title"
                type="text"
                className="form-input"
                placeholder="e.g. Environmental Engineer"
                value={jobTitle}
                onChange={(event) => setJobTitle(event.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="register-telephone" className="meta-label">
                Telephone
              </label>
              <input
                id="register-telephone"
                type="tel"
                className="form-input"
                placeholder="e.g. 02-2718-4500"
                value={telephone}
                onChange={(event) => setTelephone(event.target.value)}
                required
              />
            </div>
          </>
        )}

        <div className="form-actions">
          <button
            type="submit"
            className="primary-button"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Creating account…' : 'Create account'}
          </button>
          <a
            href={loginHref}
            className="secondary-link-button"
            onClick={(event) => {
              event.preventDefault();
              onGoToLogin(returnTo);
            }}
          >
            Already have an account? Sign in
          </a>
        </div>
      </form>
    </section>
  );
}
