export function LoadingSkeleton() {
  return (
    <div className="dashboard-skeleton" aria-busy="true" aria-label="Loading weather forecast">
      <div className="skeleton-hero glass-card">
        <div className="skeleton-line w-40 h-24" />
        <div className="skeleton-line w-25 h-14 mt-10" />
        <div className="skeleton-row mt-24">
          <div className="skeleton-circle" />
          <div className="skeleton-line w-30 h-56" />
        </div>
      </div>

      <div className="skeleton-metrics-grid">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="skeleton-tile glass-card">
            <div className="skeleton-line w-50 h-14" />
            <div className="skeleton-line w-40 h-28 mt-14" />
            <div className="skeleton-line w-70 h-12 mt-10" />
          </div>
        ))}
      </div>

      <div className="skeleton-wide glass-card">
        <div className="skeleton-line w-30 h-20" />
        <div className="skeleton-hourly-row mt-16">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="skeleton-hour-box" />
          ))}
        </div>
      </div>
    </div>
  );
}
