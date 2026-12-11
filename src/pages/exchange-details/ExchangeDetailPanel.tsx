import type { ExchangeDetails } from '../../model/types';

export interface ExchangeDetailPanelProps {
  readonly exchange: ExchangeDetails;
}

export function ExchangeDetailPanel({ exchange }: ExchangeDetailPanelProps) {
  return (
    <dl className="detail-grid" aria-label="交易所資訊">
      <div className="detail-row">
        <dt className="meta-label">交易所編號</dt>
        <dd className="detail-value numeric">{exchange.id}</dd>
      </div>
      <div className="detail-row">
        <dt className="meta-label">交易所名稱</dt>
        <dd className="detail-value">{exchange.name}</dd>
      </div>
      <div className="detail-row">
        <dt className="meta-label">國家／地區</dt>
        <dd className="detail-value">{exchange.country}</dd>
      </div>
      <div className="detail-row">
        <dt className="meta-label">幣別</dt>
        <dd className="detail-value numeric">{exchange.currency}</dd>
      </div>
    </dl>
  );
}
