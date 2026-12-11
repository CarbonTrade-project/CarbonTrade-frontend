import type { ExchangeOption } from './useSaleRecordsController';

export interface ExchangeFilterProps {
  readonly options: readonly ExchangeOption[];
  readonly selectedExchangeId: string;
  readonly onChange: (exchangeId: string) => void;
  readonly visibleCount: number;
  readonly totalCount: number;
}

export function ExchangeFilter({
  options,
  selectedExchangeId,
  onChange,
  visibleCount,
  totalCount,
}: ExchangeFilterProps) {
  return (
    <div className="filter-bar">
      <div className="filter-control">
        <label htmlFor="exchange-filter" className="meta-label">
          交易所
        </label>
        <select
          id="exchange-filter"
          className="filter-select"
          value={selectedExchangeId}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="">所有交易所</option>
          {options.map((exchange) => (
            <option key={exchange.id} value={exchange.id}>
              {exchange.name}
            </option>
          ))}
        </select>
      </div>
      <p className="filter-count numeric" aria-live="polite">
        顯示 {visibleCount} / {totalCount} 筆
      </p>
    </div>
  );
}
