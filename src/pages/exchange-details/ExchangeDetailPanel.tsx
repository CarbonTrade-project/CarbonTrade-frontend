import type { ExchangeDetails } from '../../model/types';

export interface ExchangeDetailPanelProps {
  readonly exchange: ExchangeDetails;
}

export function ExchangeDetailPanel({ exchange }: ExchangeDetailPanelProps) {
  return (
    <dl className="detail-grid" aria-label="Exchange details">
      <div className="detail-row">
        <dt className="meta-label">Exchange reference</dt>
        <dd className="detail-value numeric">{exchange.id}</dd>
      </div>
      <div className="detail-row">
        <dt className="meta-label">Exchange name</dt>
        <dd className="detail-value">{exchange.name}</dd>
      </div>
      <div className="detail-row">
        <dt className="meta-label">Country</dt>
        <dd className="detail-value">{exchange.country}</dd>
      </div>
      <div className="detail-row">
        <dt className="meta-label">Currency</dt>
        <dd className="detail-value numeric">{exchange.currency}</dd>
      </div>
    </dl>
  );
}
