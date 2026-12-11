import { FactoryHeaderTabs } from '../../components/FactoryHeaderTabs';
import {
  EmptyMessage,
  LoadingMessage,
  NotFoundMessage,
  ReadErrorMessage,
} from '../../components/QueryStateView';
import type { FactoryTab } from '../../controller/navigation';
import { ExchangeFilter } from './ExchangeFilter';
import { SaleRecordsTable } from './SaleRecordsTable';
import { useSaleRecordsController } from './useSaleRecordsController';

export interface SaleRecordsPageProps {
  readonly factoryId: string;
  readonly onBackToFactories: () => void;
  readonly onSelectTab: (tab: FactoryTab) => void;
  readonly onOpenExchange: (exchangeId: string) => void;
}

export function SaleRecordsPage({
  factoryId,
  onBackToFactories,
  onSelectTab,
  onOpenExchange,
}: SaleRecordsPageProps) {
  const {
    queryState,
    selectedExchangeId,
    setSelectedExchangeId,
    exchangeOptions,
    filteredSales,
  } = useSaleRecordsController(factoryId);

  const backToFactoryList = {
    label: 'Back to factory list',
    href: '#/',
    onClick: onBackToFactories,
  };

  if (queryState.status === 'loading') {
    return (
      <section className="page-section">
        <LoadingMessage label="Loading sale records…" />
      </section>
    );
  }

  if (queryState.status === 'error') {
    return (
      <section className="page-section">
        <ReadErrorMessage
          message={queryState.message}
          backLink={backToFactoryList}
        />
      </section>
    );
  }

  if (queryState.status === 'not-found') {
    return (
      <section className="page-section">
        <NotFoundMessage
          message={queryState.message}
          backLink={backToFactoryList}
        />
      </section>
    );
  }

  if (queryState.status === 'empty') {
    return (
      <section className="page-section">
        <EmptyMessage title="No sale records for this factory." />
      </section>
    );
  }

  const { factory, sales } = queryState.data;

  return (
    <section className="page-section" aria-label="Factory sale records">
      <FactoryHeaderTabs
        factory={factory}
        activeTab="sales"
        onSelectTab={onSelectTab}
        onBackToFactories={onBackToFactories}
      />

      <div className="tab-panel">
        <h2 className="section-heading">Sale records</h2>

        {sales.length === 0 ? (
          <EmptyMessage
            title="No sale records"
            description={`${factory.name} has no recorded carbon allowance sales.`}
          />
        ) : (
          <>
            <ExchangeFilter
              options={exchangeOptions}
              selectedExchangeId={selectedExchangeId}
              onChange={setSelectedExchangeId}
              visibleCount={filteredSales.length}
              totalCount={sales.length}
            />

            {filteredSales.length === 0 ? (
              <EmptyMessage
                title="No matching sale records"
                description="No sales match the selected exchange filter."
              />
            ) : (
              <SaleRecordsTable
                factoryId={factory.id}
                records={filteredSales}
                onOpenExchange={onOpenExchange}
              />
            )}
          </>
        )}
      </div>
    </section>
  );
}
