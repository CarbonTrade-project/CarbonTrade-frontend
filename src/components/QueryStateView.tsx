import { Link } from 'react-router-dom';

export interface StateActionLink {
  readonly label: string;
  readonly href: string;
}

export function LoadingMessage({ label = '資料載入中…' }: { readonly label?: string }) {
  return (
    <div className="state-box state-loading" role="status" aria-live="polite">
      <p>{label}</p>
    </div>
  );
}

export function FactoryListSkeleton({ count = 3 }: { readonly count?: number }) {
  return (
    <div className="skeleton-stack" role="status" aria-label="正在載入工廠列表">
      <div className="skeleton-bar skeleton-input" />
      {Array.from({ length: count }, (_, idx) => (
        <div key={idx} className="skeleton-card">
          <div className="skeleton-bar skeleton-meta" />
          <div className="skeleton-bar skeleton-title" />
          <div className="skeleton-card-metrics">
            <div className="skeleton-bar skeleton-metric" />
            <div className="skeleton-bar skeleton-metric" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({
  rows = 5,
  columns = 4,
  label = '資料載入中…',
}: {
  readonly rows?: number;
  readonly columns?: number;
  readonly label?: string;
}) {
  return (
    <div className="skeleton-stack" role="status" aria-label={label}>
      <div className="skeleton-toolbar">
        <div className="skeleton-bar skeleton-input" />
        <div className="skeleton-bar skeleton-count" />
      </div>
      <div className="skeleton-table">
        {Array.from({ length: rows }, (_, rowIdx) => (
          <div key={rowIdx} className="skeleton-table-row">
            {Array.from({ length: columns }, (_, colIdx) => (
              <div key={colIdx} className="skeleton-bar skeleton-cell" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function EmptyMessage({
  title,
  description,
}: {
  readonly title: string;
  readonly description?: string;
}) {
  return (
    <div className="state-box state-empty" role="status">
      <h2 className="state-title">{title}</h2>
      {description && <p className="state-description">{description}</p>}
    </div>
  );
}

export function ReadErrorMessage({
  message,
  backLink,
}: {
  readonly message: string;
  readonly backLink?: StateActionLink;
}) {
  return (
    <div className="state-box state-error" role="alert">
      <h2 className="state-title">讀取失敗</h2>
      <p className="state-description">{message}</p>
      {backLink && (
        <p className="state-action">
          <Link to={backLink.href} className="back-link">
            ← {backLink.label}
          </Link>
        </p>
      )}
    </div>
  );
}

export function NotFoundMessage({
  message,
  backLink,
}: {
  readonly message: string;
  readonly backLink: StateActionLink;
}) {
  return (
    <div className="state-box state-not-found" role="status">
      <h2 className="state-title">找不到資料</h2>
      <p className="state-description">{message}</p>
      <p className="state-action">
        <Link to={backLink.href} className="back-link">
          ← {backLink.label}
        </Link>
      </p>
    </div>
  );
}
