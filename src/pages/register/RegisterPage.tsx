import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ROUTES } from '../../controller/navigation';
import type { UserRole } from '../../model/authTypes';
import { useRegisterController } from './useRegisterController';

export function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = searchParams.get('returnTo');
  const returnPath = returnTo?.startsWith('/') ? returnTo : ROUTES.factoryList;
  const {
    username,
    displayName,
    password,
    role,
    ownedFactoryId,
    selectedFactory,
    jobTitle,
    telephone,
    factoryMode,
    factoryQuery,
    factorySearchResults,
    isSearchingFactories,
    hasSearchedFactory,
    factorySearchError,
    newFactoryId,
    newFactoryName,
    newFactoryAddress,
    newFactoryPurpose,
    newFactoryCarbonBalance,
    error,
    isSubmitting,
    setUsername,
    setDisplayName,
    setPassword,
    setRole,
    selectFactory,
    setJobTitle,
    setTelephone,
    setFactoryQuery,
    switchToCreateFactory,
    switchToSearchFactory,
    setNewFactoryId,
    setNewFactoryName,
    setNewFactoryAddress,
    setNewFactoryPurpose,
    setNewFactoryCarbonBalance,
    submit,
  } = useRegisterController(() => navigate(returnPath));

  const loginHref = returnTo
    ? `${ROUTES.login}?returnTo=${encodeURIComponent(returnTo)}`
    : ROUTES.login;

  return (
    <section
      className="page-section auth-page"
      aria-labelledby="register-heading"
    >
      <div className="breadcrumb-row">
        <Link to={ROUTES.factoryList} className="back-link">
          ← 返回工廠列表
        </Link>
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

            {factoryMode === 'search' ? (
              <>
                <input
                  id="register-factory"
                  type="search"
                  className="form-input"
                  placeholder="輸入工廠名稱，停止輸入後自動搜尋"
                  value={factoryQuery}
                  onChange={(event) => setFactoryQuery(event.target.value)}
                />

                {isSearchingFactories ? (
                  <p className="state-description" role="status">
                    搜尋工廠中…
                  </p>
                ) : null}

                {factorySearchError ? (
                  <p className="state-description" role="alert">
                    {factorySearchError}
                  </p>
                ) : null}

                {!isSearchingFactories && hasSearchedFactory && !factorySearchError ? (
                  factorySearchResults.length > 0 ? (
                    <div
                      className="factory-search-results"
                      role="listbox"
                      aria-label="工廠搜尋結果"
                    >
                      {factorySearchResults.map((factory) => (
                        <button
                          key={factory.id}
                          type="button"
                          className={
                            ownedFactoryId === factory.id
                              ? 'factory-search-option is-selected'
                              : 'factory-search-option'
                          }
                          onClick={() => selectFactory(factory)}
                        >
                          {factory.name}（{factory.id}）
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="register-new-factory">
                      <p className="state-description">
                        找不到符合「{factoryQuery.trim()}」的工廠。
                      </p>
                      <button
                        type="button"
                        className="secondary-button"
                        onClick={switchToCreateFactory}
                      >
                        切換並建立新工廠
                      </button>
                    </div>
                  )
                ) : null}

                {selectedFactory ? (
                  <p className="state-description">
                    已選擇：{selectedFactory.name}（{selectedFactory.id}）
                  </p>
                ) : null}
              </>
            ) : (
              <div className="register-new-factory">
                <p className="meta-label">建立新工廠（將與帳戶一併建立並綁定）</p>

                <label htmlFor="register-new-factory-id" className="meta-label">
                  工廠編號
                </label>
                <input
                  id="register-new-factory-id"
                  className="form-input"
                  placeholder="例如：B000000001（最多 10 字元）"
                  maxLength={10}
                  value={newFactoryId}
                  onChange={(event) => setNewFactoryId(event.target.value)}
                  required
                />

                <label htmlFor="register-new-factory-name" className="meta-label">
                  工廠名稱
                </label>
                <input
                  id="register-new-factory-name"
                  className="form-input"
                  placeholder="例如：晶昇半導體廠"
                  maxLength={50}
                  value={newFactoryName}
                  onChange={(event) => setNewFactoryName(event.target.value)}
                  required
                />

                <label htmlFor="register-new-factory-address" className="meta-label">
                  工廠地址
                </label>
                <input
                  id="register-new-factory-address"
                  className="form-input"
                  placeholder="例如：新竹市東區光復路12號"
                  maxLength={255}
                  value={newFactoryAddress}
                  onChange={(event) => setNewFactoryAddress(event.target.value)}
                  required
                />

                <label htmlFor="register-new-factory-purpose" className="meta-label">
                  工廠用途
                </label>
                <input
                  id="register-new-factory-purpose"
                  className="form-input"
                  placeholder="例如：半導體晶圓製造"
                  maxLength={100}
                  value={newFactoryPurpose}
                  onChange={(event) => setNewFactoryPurpose(event.target.value)}
                  required
                />

                <label htmlFor="register-new-factory-balance" className="meta-label">
                  剩餘碳額度
                </label>
                <input
                  id="register-new-factory-balance"
                  type="number"
                  step="0.01"
                  min="0"
                  className="form-input"
                  placeholder="例如：11129.98"
                  value={newFactoryCarbonBalance}
                  onChange={(event) => setNewFactoryCarbonBalance(event.target.value)}
                  required
                />

                <div className="form-actions">
                  <button
                    type="button"
                    className="secondary-link-button"
                    onClick={switchToSearchFactory}
                  >
                    返回搜尋現有工廠
                  </button>
                </div>
              </div>
            )}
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
          <Link to={loginHref} className="secondary-link-button">
            已有帳戶？前往登入
          </Link>
        </div>
      </form>
    </section>
  );
}
