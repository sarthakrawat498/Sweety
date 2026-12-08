interface FullPageStatusProps {
  title?: string
  message: string
  actionLabel?: string
  onAction?: () => void
}

export function FullPageStatus({
  title = 'Sweety',
  message,
  actionLabel,
  onAction,
}: FullPageStatusProps) {
  return (
    <main className="full-page-status">
      <div className="brand-mark" aria-hidden="true">
        S
      </div>
      <h1>{title}</h1>
      <p>{message}</p>
      {actionLabel && onAction ? (
        <button
          className="button button-primary"
          type="button"
          onClick={onAction}
        >
          {actionLabel}
        </button>
      ) : (
        <span className="loading-dots" aria-label="Loading">
          <i />
          <i />
          <i />
        </span>
      )}
    </main>
  )
}
