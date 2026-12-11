export interface StateActionLink {
  readonly label: string;
  readonly href: string;
  readonly onClick: () => void;
}

export function LoadingMessage({ label = 'Loading records…' }: { readonly label?: string }) {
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
      <h2 className="state-title">Read failure</h2>
      <p className="state-description">{message}</p>
      {backLink && (
        <p className="state-action">
          <a
            href={backLink.href}
            className="back-link"
            onClick={(event) => {
              event.preventDefault();
              backLink.onClick();
            }}
          >
            ← {backLink.label}
          </a>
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
      <h2 className="state-title">Record not found</h2>
      <p className="state-description">{message}</p>
      <p className="state-action">
        <a
          href={backLink.href}
          className="back-link"
          onClick={(event) => {
            event.preventDefault();
            backLink.onClick();
          }}
        >
          ← {backLink.label}
        </a>
      </p>
    </div>
  );
}
