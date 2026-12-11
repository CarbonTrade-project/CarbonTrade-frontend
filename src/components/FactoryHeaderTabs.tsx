import { formatQuantity } from '../controller/formatters';
import { factoryTabToRoute, toHashPath, type FactoryTab } from '../controller/navigation';
import { useAuth } from '../model/authContextDef';
import { canAccessFactoryInternalData } from '../model/authTypes';
import type { FactorySummary } from '../model/types';

export interface FactoryHeaderTabsProps {
  readonly factory: FactorySummary;
  readonly activeTab: FactoryTab;
  readonly onSelectTab: (tab: FactoryTab) => void;
  readonly onBackToFactories: () => void;
}

const TABS: readonly { readonly id: FactoryTab; readonly label: string }[] = [
  { id: 'sales', label: '交易紀錄' },
  { id: 'sensors', label: '感測器' },
  { id: 'employees', label: '員工' },
];

export function FactoryHeaderTabs({
  factory,
  activeTab,
  onSelectTab,
  onBackToFactories,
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
        <a
          href="#/"
          className="back-link"
          onClick={(event) => {
            event.preventDefault();
            onBackToFactories();
          }}
        >
          ← 返回工廠列表
        </a>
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
          const href = toHashPath(factoryTabToRoute(factory.id, tab.id));
          return (
            <a
              key={tab.id}
              href={href}
              className={`factory-tab${isActive ? ' factory-tab-active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
              onClick={(event) => {
                event.preventDefault();
                onSelectTab(tab.id);
              }}
            >
              {tab.label}
            </a>
          );
        })}
      </nav>
    </section>
  );
}
