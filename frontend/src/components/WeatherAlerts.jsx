import { ShieldAlert, ShieldCheck, Info } from 'lucide-react';
import { formatCityLocalTime, formatCityLocalDate } from '../utils/formatters';

export function WeatherAlerts({ alertsInfo, timezoneOffset = 0 }) {
  if (!alertsInfo) return null;

  const { supported, alerts = [], message } = alertsInfo;

  // Real alerts exist from OpenWeather One Call API
  if (supported && alerts.length > 0) {
    return (
      <section className="alerts-panel active-alerts glass-card fade-in-up" aria-label="Official weather alerts">
        <div className="alerts-header">
          <div className="alerts-title-group">
            <ShieldAlert size={20} className="alert-danger-icon" />
            <div>
              <h3 className="section-title">Official Weather Alerts ({alerts.length})</h3>
              <p className="section-subtitle">Live advisories reported directly by OpenWeather API</p>
            </div>
          </div>
        </div>

        <div className="alerts-list">
          {alerts.map((alert, index) => (
            <article key={`${alert.event}-${index}`} className="alert-item">
              <div className="alert-item-head">
                <h4>{alert.event}</h4>
                <span className="alert-sender">{alert.senderName}</span>
              </div>
              <p className="alert-time">
                {formatCityLocalDate(alert.start, timezoneOffset)} {formatCityLocalTime(alert.start, timezoneOffset)}
                {' — '}
                {formatCityLocalDate(alert.end, timezoneOffset)} {formatCityLocalTime(alert.end, timezoneOffset)}
              </p>
              {alert.description && <p className="alert-desc">{alert.description}</p>}
            </article>
          ))}
        </div>
      </section>
    );
  }

  // Transparent status: no fabricated alerts!
  return (
    <section className="alerts-panel glass-panel fade-in-up" aria-label="Weather alerts status">
      <div className="alerts-status-row">
        {supported ? (
          <ShieldCheck size={18} className="alert-ok-icon" />
        ) : (
          <Info size={18} className="alert-info-icon" />
        )}
        <div className="alerts-status-text">
          <strong>Official Weather Alerts: </strong>
          <span>
            {message ||
              (supported
                ? 'No active official weather alerts for this location.'
                : 'Live government alert feeds are unavailable on the current API tier.')}
          </span>
        </div>
      </div>
    </section>
  );
}
