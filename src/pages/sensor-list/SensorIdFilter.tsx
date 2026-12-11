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
          Find sensor by ID
        </label>
        <input
          id="sensor-id-filter"
          type="search"
          className="filter-input"
          placeholder="e.g. S-101"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
      <p className="filter-count numeric" aria-live="polite">
        Showing {visibleCount} of {totalCount}{' '}
        {totalCount === 1 ? 'sensor' : 'sensors'}
      </p>
    </div>
  );
}
