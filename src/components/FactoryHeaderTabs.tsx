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
  { id: 'sales', label: 'Sale records' },
  { id: 'sensors', label: 'Sensors' },
  { id: 'employees', label: 'Employees' },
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
    <section className="factory-context" aria-label="Selected factory">
      <div className="breadcrumb-row">
        <a
          href="#/"
          className="back-link"
          onClick={(event) => {
            event.preventDefault();
            onBackToFactories();
          }}
        >
          ← Back to factory list
        </a>
      </div>

      <div className="factory-header-grid">
        <div>
          <p className="meta-label">Factory {factory.id}</p>
          <h1 className="page-title">{factory.name}</h1>
        </div>
        <div className="factory-balance-box">
          <span className="meta-label">Carbon balance</span>
          <span className="balance-value numeric" data-testid="factory-carbon-balance">
            {formatQuantity(factory.carbonBalance)}
          </span>
        </div>
      </div>

      <nav className="factory-tabs" aria-label="Factory sections">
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
