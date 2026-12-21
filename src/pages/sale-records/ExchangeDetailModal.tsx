import { useEffect } from 'react';
import { useApiClient } from '../../api/apiClientContext';
import { getExchangeById } from '../../api/endpoints/trading.api';
import {
  LoadingMessage,
  ReadErrorMessage,
} from '../../components/QueryStateView';
import { useAsyncQuery } from '../../controller/useAsyncQuery';
import type { ExchangeDetails } from '../../model/types';
import { ExchangeDetailPanel } from '../exchange-details/ExchangeDetailPanel';

export interface ExchangeDetailModalProps {
  readonly exchangeId: string;
  readonly exchangeName: string;
  readonly onClose: () => void;
}

export function ExchangeDetailModal({
  exchangeId,
  exchangeName,
  onClose,
}: ExchangeDetailModalProps) {
  const client = useApiClient();
  const queryState = useAsyncQuery<ExchangeDetails>(
    client,
    `exchange-modal:${exchangeId}`,
    async () => {
      const exchange = await getExchangeById(client, exchangeId);
      if (!exchange) {
        return { status: 'not-found', message: `找不到交易所「${exchangeId}」。` };
      }
      return { status: 'ready', data: exchange };
    },
  );

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="exchange-modal-heading"
      >
        <header className="modal-header">
          <div>
            <p className="meta-label">交易所資訊</p>
            <h2 id="exchange-modal-heading" className="section-heading">
              {queryState.status === 'ready' ? queryState.data.name : exchangeName}
            </h2>
          </div>
          <button
            type="button"
            className="secondary-button button-sm"
            aria-label="關閉彈出視窗"
            onClick={onClose}
          >
            關閉
          </button>
        </header>

        <div className="modal-content">
          {queryState.status === 'loading' ? (
            <LoadingMessage label="正在載入交易所資訊…" />
          ) : null}
          {queryState.status === 'error' ? (
            <ReadErrorMessage message={queryState.message} />
          ) : null}
          {queryState.status === 'not-found' ? (
            <div className="state-box" role="status">
              <p className="state-title">找不到資料</p>
              <p className="state-description">{queryState.message}</p>
            </div>
          ) : null}
          {queryState.status === 'ready' ? (
            <ExchangeDetailPanel exchange={queryState.data} />
          ) : null}
        </div>
      </section>
    </div>
  );
}
