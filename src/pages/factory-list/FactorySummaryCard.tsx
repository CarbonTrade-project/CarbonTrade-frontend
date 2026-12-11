import { formatQuantity, formatSaleDate } from '../../controller/formatters';
import { toHashPath } from '../../controller/navigation';
import type { FactorySummary } from '../../model/types';

export interface FactorySummaryCardProps {
  readonly factory: FactorySummary;
  readonly onSelect: (factoryId: string) => void;
}

export function FactorySummaryCard({
  factory,
  onSelect,
}: FactorySummaryCardProps) {
  const href = toHashPath({ page: 'sale-records', factoryId: factory.id });

  return (
    <article
      className="factory-card"
      data-testid={`factory-card-${factory.id}`}
    >
      <div className="factory-card-header">
        <div>
          <span className="meta-label numeric">{factory.id}</span>
          <h2 className="factory-card-name">
            <a
              href={href}
              className="factory-card-link"
              onClick={(event) => {
                event.preventDefault();
                onSelect(factory.id);
              }}
            >
              {factory.name}
            </a>
          </h2>
        </div>
        <a
          href={href}
          className="text-action-link"
          onClick={(event) => {
            event.preventDefault();
            onSelect(factory.id);
          }}
        >
          View sale records →
        </a>
      </div>

      <dl className="factory-card-metrics">
        <div className="metric-cell">
          <dt className="meta-label">Carbon balance</dt>
          <dd
            className="metric-value numeric"
            data-testid={`factory-balance-${factory.id}`}
          >
            {formatQuantity(factory.carbonBalance)}
          </dd>
        </div>

        <div className="metric-cell">
          <dt className="meta-label">Latest sale</dt>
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
              No sale records
            </dd>
          )}
        </div>
      </dl>
    </article>
  );
}
