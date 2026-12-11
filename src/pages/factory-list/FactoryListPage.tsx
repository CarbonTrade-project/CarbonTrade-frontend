import {
  EmptyMessage,
  LoadingMessage,
  ReadErrorMessage,
} from '../../components/QueryStateView';
import { useAuth } from '../../model/authContextDef';
import { canAccessFactoryInternalData } from '../../model/authTypes';
import { FactorySummaryCard } from './FactorySummaryCard';
import { useFactoryListController } from './useFactoryListController';
import { useMemo, useState } from 'react';
import { Pagination } from '../../components/Pagination';

export interface FactoryListPageProps {
  readonly onSelectFactory: (factoryId: string) => void;
}

export function FactoryListPage({ onSelectFactory }: FactoryListPageProps) {
  const queryState = useFactoryListController();
  const { currentUser } = useAuth();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const matches = useMemo(() => queryState.status === 'ready'
    ? queryState.data.filter((factory) => `${factory.id} ${factory.name}`.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()))
    : [], [queryState, search]);
  const pageCount = Math.max(1, Math.ceil(matches.length / pageSize));
  const currentPage = Math.min(page, pageCount);

  return (
    <section className="page-section" aria-labelledby="factories-heading">
      <header className="page-header">
        <p className="meta-label">總覽</p>
        <h1 id="factories-heading" className="page-title">
          工廠列表
        </h1>
        <p className="page-lead">
          {currentUser
            ? '選擇工廠以查看碳權餘額、碳交易紀錄及有權限查看的內部資料。'
            : '選擇工廠以查看碳權餘額與公開碳交易紀錄。'}
        </p>
      </header>

      {queryState.status === 'loading' && (
        <LoadingMessage label="正在載入工廠列表…" />
      )}

      {queryState.status === 'error' && (
        <ReadErrorMessage message={queryState.message} />
      )}

      {queryState.status === 'empty' && (
        <EmptyMessage
          title="目前沒有工廠資料"
          description="目前的資料來源沒有回傳任何工廠紀錄。"
        />
      )}

      {queryState.status === 'ready' && (
        <>
          <div className="filter-control factory-search">
            <label htmlFor="factory-search" className="meta-label">搜尋工廠名稱或編號</label>
            <input id="factory-search" type="search" className="filter-input" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="輸入工廠名稱或編號" />
          </div>
          {matches.length ? <div className="factory-list" role="list" aria-label="工廠搜尋結果">
          {matches.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((factory) => (
            <div key={factory.id} role="listitem">
              <FactorySummaryCard
                factory={factory}
                isOwn={canAccessFactoryInternalData(currentUser, factory.id)}
                onSelect={onSelectFactory}
              />
            </div>
          ))}
        </div>
          : <EmptyMessage title="找不到符合條件的工廠" description="請調整搜尋內容。" />}
          <Pagination currentPage={currentPage} pageSize={pageSize} totalItems={matches.length} onPageChange={setPage} />
        </>
      )}
    </section>
  );
}
