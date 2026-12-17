import { Link } from 'react-router-dom';
import { ROUTES } from '../controller/navigation';
import { formatQuantity } from '../controller/formatters';
import { useAuth } from '../model/authContextDef';
import { canAccessFactoryInternalData } from '../model/authTypes';
import type { FactorySummary } from '../model/types';

type FactoryTab = 'sales' | 'sensors' | 'employees' | 'anomalies';

export interface FactoryHeaderTabsProps {
  readonly factory: FactorySummary;
  readonly activeTab: FactoryTab;
}

const TABS: readonly { readonly id: FactoryTab; readonly label: string }[] = [
  { id: 'sales', label: '交易紀錄' },
  { id: 'sensors', label: '感測器' },
  { id: 'employees', label: '員工' },
  { id: 'anomalies', label: '異常' },
];

export function FactoryHeaderTabs({
  factory,
  activeTab,
}: FactoryHeaderTabsProps) {
  const { currentUser } = useAuth();
  const canViewInternalTabs = canAccessFactoryInternalData(
    currentUser,
    factory.id,
  );
  const visibleTabs = canViewInternalTabs
    ? TABS
    : TABS.filter((tab) => tab.id === 'sales');

  return (
    <section className="factory-context" aria-label="目前選取的工廠">
      <div className="breadcrumb-row">
        <Link to={ROUTES.factoryList} className="back-link">
          ← 返回工廠列表
        </Link>
      </div>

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

      <nav className="factory-tabs" aria-label="工廠功能分頁">
        {visibleTabs.map((tab) => {
          const isActive = tab.id === activeTab;
          const factoryPath = `/factories/${encodeURIComponent(factory.id)}`;
          const href = tab.id === 'sales' ? `${factoryPath}/sales` : `${factoryPath}/${tab.id}`;
          return (
            <Link
              key={tab.id}
              to={href}
              className={`factory-tab${isActive ? ' factory-tab-active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </section>
  );
}

