import {
  EmptyMessage,
  LoadingMessage,
  ReadErrorMessage,
} from '../../components/QueryStateView';
import { useAuth } from '../../model/authContextDef';
import { FactorySummaryCard } from './FactorySummaryCard';
import { useFactoryListController } from './useFactoryListController';

export interface FactoryListPageProps {
  readonly onSelectFactory: (factoryId: string) => void;
}

export function FactoryListPage({ onSelectFactory }: FactoryListPageProps) {
  const queryState = useFactoryListController();
  const { currentUser } = useAuth();

  return (
    <section className="page-section" aria-labelledby="factories-heading">
      <header className="page-header">
        <p className="meta-label">Overview</p>
        <h1 id="factories-heading" className="page-title">
          Factories
        </h1>
        <p className="page-lead">
          {currentUser
            ? 'Select a factory to inspect its carbon allowance balance, carbon sale records, and authorized internal records.'
            : 'Select a factory to inspect its carbon allowance balance and public carbon sale records.'}
        </p>
      </header>

      {queryState.status === 'loading' && (
        <LoadingMessage label="Loading factory list…" />
      )}

      {queryState.status === 'error' && (
        <ReadErrorMessage message={queryState.message} />
      )}

      {queryState.status === 'empty' && (
        <EmptyMessage
          title="No factories available"
          description="The current data source returned no factory records."
        />
      )}

      {queryState.status === 'ready' && (
        <div className="factory-list" role="list" aria-label="Factory list">
          {queryState.data.map((factory) => (
            <div key={factory.id} role="listitem">
              <FactorySummaryCard
                factory={factory}
                onSelect={onSelectFactory}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
