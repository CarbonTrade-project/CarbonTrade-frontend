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
