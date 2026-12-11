export interface SensorIdFilterProps {
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly visibleCount: number;
  readonly totalCount: number;
}

export function SensorIdFilter({
  value,
  onChange,
  visibleCount,
  totalCount,
}: SensorIdFilterProps) {
  return (
    <div className="filter-bar">
      <div className="filter-control">
        <label htmlFor="sensor-id-filter" className="meta-label">
          依感測器編號搜尋
        </label>
        <input
          id="sensor-id-filter"
          type="search"
          className="filter-input"
          placeholder="例如：S-101"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
      <p className="filter-count numeric" aria-live="polite">
        顯示 {visibleCount} / {totalCount} 筆
      </p>
    </div>
  );
}
