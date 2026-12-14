import {
  CloudSun,
  AlertTriangle,
  KeyRound,
  SearchX,
  RefreshCw,
  MapPin,
} from 'lucide-react';

const QUICK_CITIES = ['London', 'New York', 'Tokyo', 'Paris', 'Mumbai', 'Sydney'];

export function EmptyState({ error, onSelectCity, onRetry }) {
  if (error) {
    const isNotFound = error.code === 'CITY_NOT_FOUND';
    const isApiKeyIssue =
      error.code === 'API_KEY_MISSING' || error.code === 'API_KEY_INVALID';

    return (
      <section className="status-state glass-card fade-in-up" role="alert">
        <div className={`status-icon-circle ${isApiKeyIssue ? 'warn' : 'error'}`}>
          {isNotFound ? (
            <SearchX size={32} />
          ) : isApiKeyIssue ? (
            <KeyRound size={32} />
          ) : (
            <AlertTriangle size={32} />
          )}
        </div>

        <h2 className="status-title">
          {isNotFound
            ? 'City Not Found'
            : isApiKeyIssue
            ? 'OpenWeather API Key Required'
            : 'Unable to Load Weather Data'}
        </h2>

        <p className="status-message">{error.message}</p>

        {isApiKeyIssue && (
          <div className="setup-hint-box">
            <p>
              To fetch live weather, copy <code>backend/.env.example</code> to{' '}
              <code>backend/.env</code>, add your free OpenWeather key to{' '}
              <code>OPENWEATHER_API_KEY</code>, and restart the backend server.
            </p>
          </div>
        )}

        <div className="status-actions">
          {onRetry && (
            <button type="button" className="primary-btn" onClick={onRetry}>
              <RefreshCw size={16} />
              Try Again
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="status-state glass-card fade-in-up">
      <div className="status-icon-circle brand">
        <CloudSun size={34} />
      </div>
      <h2 className="status-title">Plan Your Day with Real-Time Weather</h2>
      <p className="status-message">
        Search any city above or use your current location to view live metrics, hourly and 5-day forecasts, and tailored activity suggestions.
      </p>

      <div className="quick-cities-block">
        <span className="quick-cities-label">Popular destinations:</span>
        <div className="quick-cities-list">
          {QUICK_CITIES.map((city) => (
            <button
              key={city}
              type="button"
              className="quick-city-pill"
              onClick={() => onSelectCity(city)}
            >
              <MapPin size={14} />
              {city}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
