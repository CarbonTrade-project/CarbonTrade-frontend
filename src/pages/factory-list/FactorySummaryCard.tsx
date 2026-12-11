import { Link } from 'react-router-dom';
import { formatQuantity, formatSaleDate } from '../../controller/formatters';
import type { FactorySummary } from '../../model/types';

export interface FactorySummaryCardProps {
  readonly factory: FactorySummary;
  readonly isOwn?: boolean;
}

export function FactorySummaryCard({
  factory,
  isOwn = false,
}: FactorySummaryCardProps) {
  const href = `/factories/${encodeURIComponent(factory.id)}/sales`;

  return (
    <article
      className={isOwn ? 'factory-card factory-card--own' : 'factory-card'}
      data-testid={`factory-card-${factory.id}`}
    >
      <div className="factory-card-header">
        <div>
          <span className="meta-label numeric">
            {factory.id}
            {isOwn && ' · 我的公司'}
          </span>
          <h2 className="factory-card-name">
            <Link to={href} className="factory-card-link">
              {factory.name}
            </Link>
          </h2>
        </div>
        <Link to={href} className="text-action-link">
          查看交易紀錄 →
        </Link>
      </div>

      <dl className="factory-card-metrics">
        <div className="metric-cell">
          <dt className="meta-label">碳權餘額</dt>
          <dd
            className="metric-value numeric"
            data-testid={`factory-balance-${factory.id}`}
          >
            {formatQuantity(factory.carbonBalance)}
          </dd>
        </div>

        <div className="metric-cell">
          <dt className="meta-label">最近交易</dt>
          {factory.latestSale ? (
            <dd
              className="metric-value-group"
              data-testid={`factory-latest-sale-${factory.id}`}
            >
              <span className="metric-detail numeric">
                {formatSaleDate(factory.latestSale.transactionTime)}
              </span>
              <span className="metric-separator" aria-hidden="true">
                /
              </span>
              <span className="metric-detail numeric">
                {formatQuantity(factory.latestSale.quantitySold)}
              </span>
            </dd>
          ) : (
            <dd
              className="metric-empty"
              data-testid={`factory-latest-sale-${factory.id}`}
            >
              尚無交易紀錄
            </dd>
          )}
        </div>
      </dl>
    </article>
  );
}
