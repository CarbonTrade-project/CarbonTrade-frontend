import { getAccessToken } from '../api/authTokenStorage';
import { formatQuantity } from '../controller/formatters';
import { useAuth } from '../model/authContextDef';
import { canAccessFactoryInternalData } from '../model/authTypes';
import type { FactorySummary } from '../model/types';

type FactoryTab = 'sales' | 'sensors' | 'employees' | 'anomalies';

export interface FactoryHeaderTabsProps {
  readonly factory: FactorySummary;
  readonly activeTab?: FactoryTab;
}

export function FactoryHeaderTabs({ factory }: FactoryHeaderTabsProps) {
  const { currentUser } = useAuth();
  const shownInAppHeader =
    Boolean(getAccessToken())
    && Boolean(currentUser)
    && canAccessFactoryInternalData(currentUser, factory.id);

  if (shownInAppHeader) {
    return null;
  }

  return (
    <section className="factory-context" aria-label="目前選取的工廠">
      <div className="factory-header-grid">
        <div>
          <p className="meta-label">工廠 {factory.id}</p>
          <h1 className="page-title">{factory.name}</h1>
        </div>
        <div className="factory-balance-box">
          <span className="meta-label">碳權餘額</span>
          <span className="balance-value numeric" data-testid="factory-carbon-balance">
            {formatQuantity(factory.carbonBalance)}
          </span>
        </div>
      </div>
    </section>
  );
}
