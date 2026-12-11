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
    label: '返回交易紀錄',
    href: backHref,
    onClick: onBackToSales,
  };

  if (queryState.status === 'loading') {
    return (
      <section className="page-section">
        <LoadingMessage label="正在載入交易所資訊…" />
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
        <EmptyMessage title="目前沒有交易所資訊。" />
      </section>
    );
  }

  const { exchange, factory } = queryState.data;
  const backLabel = factory
    ? `返回${factory.name}的交易紀錄`
    : '返回交易紀錄';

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
        <p className="meta-label">交易所資訊</p>
        <h1 id="exchange-heading" className="page-title">
          {exchange.name}
        </h1>
      </header>

      <ExchangeDetailPanel exchange={exchange} />
    </section>
  );
}
