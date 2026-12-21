import { FactoryHeaderTabs } from '../../components/FactoryHeaderTabs';
import {
  EmptyMessage,
  NotFoundMessage,
  ReadErrorMessage,
  TableSkeleton,
} from '../../components/QueryStateView';
import { ExchangeDetailModal } from './ExchangeDetailModal';
import { ExchangeFilter } from './ExchangeFilter';
import { SaleRecordsTable } from './SaleRecordsTable';
import { useSaleRecordsController } from './useSaleRecordsController';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Pagination } from '../../components/Pagination';

export function SaleRecordsPage() {
  const { factoryId = '' } = useParams();
  const [page, setPage] = useState(1);
  const [activeExchange, setActiveExchange] = useState<{
    readonly id: string;
    readonly name: string;
  } | null>(null);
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
    href: '/',
  };

  if (queryState.status === 'loading') {
    return (
      <section className="page-section">
        <TableSkeleton rows={6} columns={6} label="正在載入交易紀錄…" />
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
      />

      <div className="tab-panel">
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
                records={filteredSales.slice((Math.min(page, Math.max(1, Math.ceil(filteredSales.length / pageSize))) - 1) * pageSize, Math.min(page, Math.max(1, Math.ceil(filteredSales.length / pageSize))) * pageSize)}
                onSelectExchange={(id, name) => setActiveExchange({ id, name })}
              />
              <Pagination currentPage={Math.min(page, Math.max(1, Math.ceil(filteredSales.length / pageSize)))} pageSize={pageSize} totalItems={filteredSales.length} onPageChange={setPage} />
              </>
            )}
          </>
        )}
      </div>

      {activeExchange ? (
        <ExchangeDetailModal
          exchangeId={activeExchange.id}
          exchangeName={activeExchange.name}
          onClose={() => setActiveExchange(null)}
        />
      ) : null}
    </section>
  );
}
