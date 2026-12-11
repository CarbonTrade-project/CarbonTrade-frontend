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
import { useState } from 'react';
import { Pagination } from '../../components/Pagination';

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
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const {
    queryState,
    selectedExchangeId,
    setSelectedExchangeId,
    exchangeOptions,
    filteredSales,
  } = useSaleRecordsController(factoryId);

  const backToFactoryList = {
    label: '返回工廠列表',
    href: '#/',
    onClick: onBackToFactories,
  };

  if (queryState.status === 'loading') {
    return (
      <section className="page-section">
        <LoadingMessage label="正在載入交易紀錄…" />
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
        <EmptyMessage title="此工廠尚無交易紀錄。" />
      </section>
    );
  }

  const { factory, sales } = queryState.data;

  return (
    <section className="page-section" aria-label="工廠交易紀錄">
      <FactoryHeaderTabs
        factory={factory}
        activeTab="sales"
        onSelectTab={onSelectTab}
        onBackToFactories={onBackToFactories}
      />

      <div className="tab-panel">
        <h2 className="section-heading">交易紀錄</h2>

        {sales.length === 0 ? (
          <EmptyMessage
            title="尚無交易紀錄"
            description={`${factory.name} 尚未有碳權交易紀錄。`}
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
                title="沒有符合條件的交易紀錄"
                description="找不到符合所選交易所篩選條件的紀錄。"
              />
            ) : (
              <>
              <SaleRecordsTable
                factoryId={factory.id}
                records={filteredSales.slice((Math.min(page, Math.max(1, Math.ceil(filteredSales.length / pageSize))) - 1) * pageSize, Math.min(page, Math.max(1, Math.ceil(filteredSales.length / pageSize))) * pageSize)}
                onOpenExchange={onOpenExchange}
              />
              <Pagination currentPage={Math.min(page, Math.max(1, Math.ceil(filteredSales.length / pageSize)))} pageSize={pageSize} totalItems={filteredSales.length} onPageChange={setPage} />
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}
