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
    factoryQuery,
    newFactoryName,
    newFactoryAddress,
    isCreatingFactory,
    error,
    isSubmitting,
    setUsername,
    setDisplayName,
    setPassword,
    setRole,
    setOwnedFactoryId,
    setJobTitle,
    setTelephone,
    setFactoryQuery,
    setNewFactoryName,
    setNewFactoryAddress,
    createFactory,
    submit,
  } = useRegisterController(onRegisterSuccess);
  const factoryMatches = factories.filter((factory) =>
    `${factory.id} ${factory.name}`.toLocaleLowerCase().includes(factoryQuery.trim().toLocaleLowerCase()),
  );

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
          ← 返回工廠列表
        </a>
      </div>

      <header className="page-header">
        <p className="meta-label">帳戶註冊</p>
        <h1 id="register-heading" className="page-title">
          建立帳戶
        </h1>
        <p className="page-lead">
          註冊為廠區負責人以管理工廠員工，或註冊為員工，等待負責人將你加入工廠名單。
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
            <p className="state-title">註冊失敗</p>
            <p className="state-description">{error}</p>
          </div>
        )}

        <fieldset className="form-fieldset">
          <legend className="meta-label">帳戶身分</legend>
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
                <strong>廠區負責人</strong> — 可將已註冊員工加入所屬工廠。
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
                <strong>員工</strong> — 可查看感測器與員工資料，並由工廠負責人加入工廠。
              </span>
            </label>
          </div>
        </fieldset>

        <div className="form-field">
          <label htmlFor="register-username" className="meta-label">
            帳號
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
            顯示名稱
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
            密碼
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
              所屬工廠
            </label>
            <input id="register-factory" type="search" className="form-input" placeholder="搜尋工廠名稱或編號" value={factoryQuery} onChange={(event) => setFactoryQuery(event.target.value)} />
            {factoryQuery.trim() ? (
              <div className="factory-search-results" role="listbox" aria-label="工廠搜尋結果">
                {factoryMatches.map((factory) => (
                  <button key={factory.id} type="button" className={ownedFactoryId === factory.id ? 'factory-search-option is-selected' : 'factory-search-option'} onClick={() => setOwnedFactoryId(factory.id)}>
                    {factory.name}（{factory.id}）
                  </button>
                ))}
                {factoryMatches.length === 0 ? <p className="state-description">找不到符合的工廠，可以直接新增。</p> : null}
              </div>
            ) : null}
            {ownedFactoryId ? <p className="state-description">已選擇：{factories.find((factory) => factory.id === ownedFactoryId)?.name ?? ownedFactoryId}</p> : null}
            <div className="register-new-factory">
              <p className="meta-label">找不到工廠？直接新增</p>
              <input className="form-input" aria-label="新工廠名稱" placeholder="工廠名稱" value={newFactoryName} onChange={(event) => setNewFactoryName(event.target.value)} />
              <input className="form-input" aria-label="新工廠地址" placeholder="工廠地址" value={newFactoryAddress} onChange={(event) => setNewFactoryAddress(event.target.value)} />
              <button type="button" className="secondary-button" disabled={isCreatingFactory || !newFactoryName.trim() || !newFactoryAddress.trim()} onClick={() => void createFactory()}>{isCreatingFactory ? '新增中…' : '新增並選擇工廠'}</button>
            </div>
          </div>
        ) : (
          <>
            <div className="form-field">
              <label htmlFor="register-job-title" className="meta-label">
                職稱
              </label>
              <input
                id="register-job-title"
                type="text"
                className="form-input"
                placeholder="例如：環境工程師"
                value={jobTitle}
                onChange={(event) => setJobTitle(event.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="register-telephone" className="meta-label">
                電話
              </label>
              <input
                id="register-telephone"
                type="tel"
                className="form-input"
                placeholder="例如：02-2718-4500"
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
            {isSubmitting ? '建立中…' : '建立帳戶'}
          </button>
          <a
            href={loginHref}
            className="secondary-link-button"
            onClick={(event) => {
              event.preventDefault();
              onGoToLogin(returnTo);
            }}
          >
            已有帳戶？前往登入
          </a>
        </div>
      </form>
    </section>
  );
}
