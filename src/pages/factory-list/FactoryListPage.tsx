import { useState } from 'react';
import { Pagination } from '../../components/Pagination';
import {
  EmptyMessage,
  FactoryListSkeleton,
  ReadErrorMessage,
} from '../../components/QueryStateView';
import { useAuth } from '../../model/authContextDef';
import { isUserFactory } from '../../model/authTypes';
import { FactorySummaryCard } from './FactorySummaryCard';
import { useFactoryListController } from './useFactoryListController';

export function FactoryListPage() {
  const { currentUser } = useAuth();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const queryState = useFactoryListController(search);
  const pageSize = 10;

  const factories = queryState.status === 'ready' ? queryState.data : [];
  const pageCount = Math.max(1, Math.ceil(factories.length / pageSize));
  const currentPage = Math.min(page, pageCount);

  return (
    <section className="page-section" aria-labelledby="factories-heading">
      <header className="page-header">
        <h1 id="factories-heading" className="page-title">
          工廠列表
        </h1>
      </header>

      <div className="filter-control factory-search">
        <label htmlFor="factory-search" className="meta-label">
          搜尋工廠名稱
        </label>
        <input
          id="factory-search"
          type="search"
          className="filter-input"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder="輸入工廠名稱（由後端 API 搜尋）"
        />
      </div>

      {queryState.status === 'loading' && <FactoryListSkeleton count={3} />}

      {queryState.status === 'error' && (
        <ReadErrorMessage message={queryState.message} />
      )}

      {queryState.status === 'empty' && (
        <EmptyMessage
          title={search.trim() ? '找不到符合條件的工廠' : '目前沒有工廠資料'}
          description={
            search.trim()
              ? '請調整搜尋內容。'
              : '目前的資料來源沒有回傳任何工廠紀錄。'
          }
        />
      )}

      {queryState.status === 'ready' && (
        <>
          <div className="factory-list" role="list" aria-label="工廠搜尋結果">
            {factories
              .slice((currentPage - 1) * pageSize, currentPage * pageSize)
              .map((factory) => (
                <div key={factory.id} role="listitem">
                  <FactorySummaryCard
                    factory={factory}
                    isOwn={isUserFactory(currentUser, factory.id)}
                  />
                </div>
              ))}
          </div>
          <Pagination
            currentPage={currentPage}
            pageSize={pageSize}
            totalItems={factories.length}
            onPageChange={setPage}
          />
        </>
      )}
    </section>
  );
}
