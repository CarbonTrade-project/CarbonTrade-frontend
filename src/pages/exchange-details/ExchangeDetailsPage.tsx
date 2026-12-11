import {
  EmptyMessage,
  LoadingMessage,
  NotFoundMessage,
  ReadErrorMessage,
} from '../../components/QueryStateView';
import { toHashPath } from '../../controller/navigation';
import { ExchangeDetailPanel } from './ExchangeDetailPanel';
import { useExchangeDetailsController } from './useExchangeDetailsController';

export interface ExchangeDetailsPageProps {
  readonly factoryId: string;
  readonly exchangeId: string;
  readonly onBackToSales: () => void;
}

export function ExchangeDetailsPage({
  factoryId,
  exchangeId,
  onBackToSales,
}: ExchangeDetailsPageProps) {
  const queryState = useExchangeDetailsController(factoryId, exchangeId);
  const backHref = toHashPath({ page: 'sale-records', factoryId });
  const defaultBackLink = {
    label: 'Back to sale records',
    href: backHref,
    onClick: onBackToSales,
  };

  if (queryState.status === 'loading') {
    return (
      <section className="page-section">
        <LoadingMessage label="Loading exchange details…" />
      </section>
    );
  }

  if (queryState.status === 'error') {
    return (
      <section className="page-section">
        <ReadErrorMessage
          message={queryState.message}
          backLink={defaultBackLink}
        />
      </section>
    );
  }

  if (queryState.status === 'not-found') {
    return (
      <section className="page-section">
        <NotFoundMessage
          message={queryState.message}
          backLink={defaultBackLink}
        />
      </section>
    );
  }

  if (queryState.status === 'empty') {
    return (
      <section className="page-section">
        <EmptyMessage title="No exchange details available." />
      </section>
    );
  }

  const { exchange, factory } = queryState.data;
  const backLabel = factory
    ? `Back to ${factory.name} sale records`
    : 'Back to sale records';

  return (
    <section className="page-section" aria-labelledby="exchange-heading">
      <div className="breadcrumb-row">
        <a
          href={backHref}
          className="back-link"
          onClick={(event) => {
            event.preventDefault();
            onBackToSales();
          }}
        >
          ← {backLabel}
        </a>
      </div>

      <header className="page-header">
        <p className="meta-label">Exchange details</p>
        <h1 id="exchange-heading" className="page-title">
          {exchange.name}
        </h1>
      </header>

      <ExchangeDetailPanel exchange={exchange} />
    </section>
  );
}
