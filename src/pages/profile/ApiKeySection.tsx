import { useState } from 'react';
import { useApiClient } from '../../api/apiClientContext';
import type { ApiKeyRecord } from '../../api/dtos';
import {
  createFactoryApiKey,
  deleteFactoryApiKey,
  listFactoryApiKeys,
} from '../../api/endpoints/apiKey.api';
import { LoadingMessage, ReadErrorMessage } from '../../components/QueryStateView';
import { useAsyncQuery } from '../../controller/useAsyncQuery';
import type { AuthUser } from '../../model/authTypes';

function maskApiKey(key: string): string {
  if (key.length <= 10) return '••••••••';
  return `${key.slice(0, 6)}••••••••${key.slice(-4)}`;
}

export function ApiKeySection({ user }: { readonly user: AuthUser }) {
  const client = useApiClient();
  const factoryIds = user.ownedFactoryIds;

  const [selectedFactoryId, setSelectedFactoryId] = useState(factoryIds[0] ?? '');
  const activeFactoryId = factoryIds.includes(selectedFactoryId)
    ? selectedFactoryId
    : factoryIds[0] ?? '';

  const [refreshTick, setRefreshTick] = useState(0);
  const [newKeyName, setNewKeyName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [revealedIds, setRevealedIds] = useState<ReadonlySet<number>>(new Set());
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionStatus, setActionStatus] = useState<string | null>(null);

  const apiKeysQuery = useAsyncQuery<readonly ApiKeyRecord[]>(
    client,
    `profile-api-keys:${activeFactoryId}:${refreshTick}`,
    async () => {
      if (!activeFactoryId) return { status: 'ready', data: [] };
      const items = await listFactoryApiKeys(client, activeFactoryId);
      return { status: 'ready', data: items };
    },
  );

  const toggleReveal = (id: number) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleCopy = async (record: ApiKeyRecord) => {
    try {
      await navigator.clipboard.writeText(record.key);
      setCopiedId(record.id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === record.id ? null : current));
      }, 2000);
    } catch {
      setActionError('無法複製到剪貼簿，請手動選取複製。');
    }
  };

  const handleCreate = async () => {
    if (!activeFactoryId) return;
    setActionError(null);
    setActionStatus(null);

    const trimmedName = newKeyName.trim();
    if (!trimmedName) {
      setActionError('請輸入 API Key 名稱。');
      return;
    }

    setIsCreating(true);
    try {
      const created = await createFactoryApiKey(client, activeFactoryId, trimmedName);
      setNewKeyName('');
      setRevealedIds((prev) => new Set(prev).add(created.id));
      setActionStatus(`已建立 API Key「${created.name}」。`);
      setRefreshTick((t) => t + 1);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : '建立 API Key 失敗。');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDelete = async (record: ApiKeyRecord) => {
    if (!activeFactoryId) return;
    setActionError(null);
    setActionStatus(null);
    setDeletingId(record.id);
    try {
      await deleteFactoryApiKey(client, activeFactoryId, record.id);
      setRevealedIds((prev) => {
        const next = new Set(prev);
        next.delete(record.id);
        return next;
      });
      setActionStatus(`已刪除 API Key「${record.name}」。`);
      setRefreshTick((t) => t + 1);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : '刪除 API Key 失敗。');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section
      className="profile-card profile-api-key-card"
      aria-labelledby="api-key-heading"
    >
      <header className="profile-card-header">
        <p className="meta-label">API 整合管理</p>
        <h2 id="api-key-heading" className="section-heading">
          API Key
        </h2>
      </header>

      {factoryIds.length === 0 ? (
        <p className="state-description">
          尚未綁定任何工廠，目前無法管理 API Key。
        </p>
      ) : (
        <>
          {factoryIds.length > 1 ? (
            <div className="form-field api-key-factory-select">
              <label htmlFor="api-key-factory-select" className="meta-label">
                選擇工廠
              </label>
              <select
                id="api-key-factory-select"
                className="form-input"
                value={activeFactoryId}
                onChange={(e) => {
                  setSelectedFactoryId(e.target.value);
                  setActionError(null);
                  setActionStatus(null);
                }}
              >
                {factoryIds.map((id) => (
                  <option key={id} value={id}>
                    {id}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <p className="meta-label">工廠編號：{activeFactoryId}</p>
          )}

          {actionError ? (
            <div className="state-box state-error" role="alert">
              <p className="state-description">{actionError}</p>
            </div>
          ) : null}

          {actionStatus ? (
            <p className="inline-status" role="status">
              {actionStatus}
            </p>
          ) : null}

          <form
            className="api-key-create-form"
            onSubmit={(event) => {
              event.preventDefault();
              void handleCreate();
            }}
          >
            <div className="form-field api-key-name-field">
              <label htmlFor="api-key-name" className="meta-label">
                新 API Key 名稱
              </label>
              <input
                id="api-key-name"
                type="text"
                className="form-input"
                maxLength={100}
                placeholder="例如：感測器資料上傳金鑰"
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="primary-button" disabled={isCreating}>
              {isCreating ? '建立中…' : '建立 API Key'}
            </button>
          </form>

          {apiKeysQuery.status === 'loading' ? (
            <LoadingMessage label="正在載入 API Key…" />
          ) : null}

          {apiKeysQuery.status === 'error' ? (
            <ReadErrorMessage message={apiKeysQuery.message} />
          ) : null}

          {apiKeysQuery.status === 'ready' && apiKeysQuery.data.length === 0 ? (
            <p className="state-description">此工廠目前尚未建立任何 API Key。</p>
          ) : null}

          {apiKeysQuery.status === 'ready' && apiKeysQuery.data.length > 0 ? (
            <div className="table-scroll">
              <table className="data-table" aria-label="API Key 列表">
                <thead>
                  <tr>
                    <th scope="col">名稱</th>
                    <th scope="col">API Key</th>
                    <th scope="col">建立者</th>
                    <th scope="col">建立時間</th>
                    <th scope="col">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {apiKeysQuery.data.map((record) => {
                    const isRevealed = revealedIds.has(record.id);
                    const isCopied = copiedId === record.id;
                    return (
                      <tr key={record.id} data-testid={`api-key-row-${record.id}`}>
                        <td>{record.name}</td>
                        <td>
                          <code className="api-key-value numeric">
                            {isRevealed ? record.key : maskApiKey(record.key)}
                          </code>
                        </td>
                        <td>{record.createdByName || '—'}</td>
                        <td className="numeric">{record.createdAt}</td>
                        <td>
                          <div className="api-key-row-actions">
                            <button
                              type="button"
                              className="secondary-button"
                              onClick={() => toggleReveal(record.id)}
                            >
                              {isRevealed ? '隱藏' : '查看'}
                            </button>
                            <button
                              type="button"
                              className="secondary-button"
                              onClick={() => void handleCopy(record)}
                            >
                              {isCopied ? '已複製' : '複製'}
                            </button>
                            <button
                              type="button"
                              className="danger-button"
                              disabled={deletingId === record.id}
                              onClick={() => void handleDelete(record)}
                            >
                              {deletingId === record.id ? '刪除中…' : '刪除'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}
