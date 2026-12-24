import { Link } from 'react-router-dom';
import { LoadingMessage, ReadErrorMessage } from '../../components/QueryStateView';
import { ROUTES } from '../../controller/navigation';
import type { AuthUser } from '../../model/authTypes';
import type { FactorySummary } from '../../model/types';
import { ApiKeySection } from './ApiKeySection';
import {
  useFactoryEditController,
  useOwnedFactoryController,
  usePersonalProfileController,
  useProfilePageController,
} from './useProfileController';

function PersonalProfileCard({ user }: { readonly user: AuthUser }) {
  const {
    displayName,
    jobTitle,
    telephone,
    currentPassword,
    newPassword,
    isSaving,
    error,
    savedMessage,
    setDisplayName,
    setJobTitle,
    setTelephone,
    setCurrentPassword,
    setNewPassword,
    submit,
  } = usePersonalProfileController(user);

  return (
    <section className="profile-card" aria-labelledby="personal-profile-heading">
      <header className="profile-card-header">
        <p className="meta-label">
          {user.username} · {user.role === 'owner' ? '廠區負責人' : '員工'}
        </p>
        <h2 id="personal-profile-heading" className="section-heading">
          個人資訊
        </h2>
      </header>

      <form
        className="profile-form"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        {error ? (
          <div className="state-box state-error" role="alert">
            <p className="state-description">{error}</p>
          </div>
        ) : null}

        {savedMessage ? (
          <p className="inline-status" role="status">
            {savedMessage}
          </p>
        ) : null}

        <div className="form-field">
          <label htmlFor="profile-display-name" className="meta-label">
            顯示名稱
          </label>
          <input
            id="profile-display-name"
            type="text"
            className="form-input"
            maxLength={100}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
          />
        </div>

        <div className="register-field-row">
          <div className="form-field">
            <label htmlFor="profile-job-title" className="meta-label">
              職稱
            </label>
            <input
              id="profile-job-title"
              type="text"
              className="form-input"
              maxLength={100}
              placeholder="例如：廠長、環境工程師"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="profile-telephone" className="meta-label">
              電話
            </label>
            <input
              id="profile-telephone"
              type="tel"
              className="form-input"
              maxLength={30}
              placeholder="例如：0912-345-678"
              value={telephone}
              onChange={(e) => setTelephone(e.target.value)}
            />
          </div>
        </div>

        <div className="profile-password-section">
          <p className="meta-label">變更密碼（選填）</p>
          <div className="register-field-row">
            <div className="form-field">
              <label htmlFor="profile-current-password" className="meta-label">
                目前密碼
              </label>
              <input
                id="profile-current-password"
                type="password"
                className="form-input"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="profile-new-password" className="meta-label">
                新密碼
              </label>
              <input
                id="profile-new-password"
                type="password"
                className="form-input"
                autoComplete="new-password"
                placeholder="至少 4 個字元"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="primary-button" disabled={isSaving}>
            {isSaving ? '儲存中…' : '儲存個人資訊'}
          </button>
        </div>
      </form>
    </section>
  );
}

function FactoryEditForm({
  factory,
  onSaved,
}: {
  readonly factory: FactorySummary;
  readonly onSaved: () => void;
}) {
  const {
    name,
    address,
    purpose,
    carbonBalance,
    isSaving,
    error,
    savedMessage,
    setName,
    setAddress,
    setPurpose,
    setCarbonBalance,
    submit,
  } = useFactoryEditController(factory, onSaved);

  return (
    <form
      className="profile-form"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      {error ? (
        <div className="state-box state-error" role="alert">
          <p className="state-description">{error}</p>
        </div>
      ) : null}

      {savedMessage ? (
        <p className="inline-status" role="status">
          {savedMessage}
        </p>
      ) : null}

      <div className="register-field-row">
        <div className="form-field">
          <label htmlFor="profile-factory-id" className="meta-label">
            工廠編號
          </label>
          <input
            id="profile-factory-id"
            type="text"
            className="form-input numeric"
            value={factory.id}
            disabled
          />
        </div>

        <div className="form-field">
          <label htmlFor="profile-factory-name" className="meta-label">
            工廠名稱
          </label>
          <input
            id="profile-factory-name"
            type="text"
            className="form-input"
            maxLength={50}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="form-field">
        <label htmlFor="profile-factory-address" className="meta-label">
          工廠地址
        </label>
        <input
          id="profile-factory-address"
          type="text"
          className="form-input"
          maxLength={255}
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          required
        />
      </div>

      <div className="register-field-row">
        <div className="form-field">
          <label htmlFor="profile-factory-purpose" className="meta-label">
            工廠用途
          </label>
          <input
            id="profile-factory-purpose"
            type="text"
            className="form-input"
            maxLength={100}
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="profile-factory-balance" className="meta-label">
            剩餘碳額度
          </label>
          <input
            id="profile-factory-balance"
            type="number"
            step="0.01"
            min="0"
            className="form-input numeric"
            value={carbonBalance}
            onChange={(e) => setCarbonBalance(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="primary-button" disabled={isSaving}>
          {isSaving ? '儲存中…' : '儲存工廠資訊'}
        </button>
      </div>
    </form>
  );
}

function OwnedFactoryCard({
  factoryIds,
}: {
  readonly factoryIds: readonly string[];
}) {
  const { activeFactoryId, factoryQuery, setSelectedId, refresh } =
    useOwnedFactoryController(factoryIds);

  return (
    <section className="profile-card" aria-labelledby="factory-profile-heading">
      <header className="profile-card-header">
        <p className="meta-label">廠區管理</p>
        <h2 id="factory-profile-heading" className="section-heading">
          我的工廠資訊
        </h2>
      </header>

      {factoryIds.length > 1 ? (
        <div className="form-field">
          <label htmlFor="profile-factory-select" className="meta-label">
            選擇工廠
          </label>
          <select
            id="profile-factory-select"
            className="form-input"
            value={activeFactoryId}
            onChange={(e) => setSelectedId(e.target.value)}
          >
            {factoryIds.map((id) => (
              <option key={id} value={id}>
                {id}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      {factoryQuery.status === 'loading' ? (
        <LoadingMessage label="正在載入工廠資訊…" />
      ) : null}

      {factoryQuery.status === 'error' ? (
        <ReadErrorMessage message={factoryQuery.message} />
      ) : null}

      {factoryQuery.status === 'ready' && factoryQuery.data ? (
        <FactoryEditForm
          key={`${factoryQuery.data.id}:${factoryQuery.data.name}:${factoryQuery.data.carbonBalance}:${factoryQuery.data.address ?? ''}:${factoryQuery.data.purpose ?? ''}`}
          factory={factoryQuery.data}
          onSaved={refresh}
        />
      ) : null}
    </section>
  );
}

export function ProfilePage() {
  const { currentUser, isLoading, hasOwnedFactories } = useProfilePageController();

  if (isLoading) {
    return (
      <section className="page-section">
        <LoadingMessage label="正在確認登入狀態…" />
      </section>
    );
  }

  if (!currentUser) {
    return (
      <section className="page-section">
        <div className="state-box auth-gate-box" role="region" aria-label="需要登入">
          <h1 className="auth-gate-title">請先登入以管理個人與工廠資訊</h1>
          <div className="auth-gate-actions">
            <Link
              to={`${ROUTES.login}?returnTo=${encodeURIComponent(ROUTES.profile)}`}
              className="primary-link-button"
            >
              前往登入
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="page-section" aria-labelledby="profile-page-heading">
      <header className="page-header">
        <h1 id="profile-page-heading" className="page-title">
          帳戶與工廠設定
        </h1>
      </header>

      <div className={hasOwnedFactories ? 'profile-page-grid' : 'profile-page-single'}>
        <PersonalProfileCard
          key={`${currentUser.id}:${currentUser.displayName}:${currentUser.jobTitle ?? ''}:${currentUser.telephone ?? ''}`}
          user={currentUser}
        />

        {hasOwnedFactories ? (
          <OwnedFactoryCard factoryIds={currentUser.ownedFactoryIds} />
        ) : null}
      </div>

      {hasOwnedFactories ? <ApiKeySection user={currentUser} /> : null}
    </section>
  );
}
