export function LoadingObservations() {
  return (
    <section
      className="obs-grid"
      aria-label="Carregando observações de biodiversidade"
      aria-busy="true"
    >
      {Array.from({ length: 8 }, (_, idx) => (
        <div key={idx} className="skeleton-card">
          <div className="skeleton-photo" />
          <div className="skeleton-content">
            <div className="skeleton-bar short" />
            <div className="skeleton-bar" />
            <div className="skeleton-bar medium" />
          </div>
        </div>
      ))}
    </section>
  );
}

interface ErrorBannerProps {
  message: string;
  onRetry: () => void;
}

export function ErrorBanner({ message, onRetry }: ErrorBannerProps) {
  return (
    <section className="state-card error-card" role="alert">
      <h2>Falha ao carregar observações</h2>
      <p>{message}</p>
      <button type="button" className="btn-primary" onClick={onRetry}>
        Tentar novamente
      </button>
    </section>
  );
}

interface EmptyBannerProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyBanner({ title, description, actionLabel, onAction }: EmptyBannerProps) {
  return (
    <section className="state-card" role="status">
      <h2>{title}</h2>
      <p>{description}</p>
      {actionLabel && onAction && (
        <button type="button" className="btn-secondary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </section>
  );
}
