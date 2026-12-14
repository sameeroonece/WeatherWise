import { Droplets, Clock3 } from 'lucide-react';
import { WeatherIcon } from './WeatherIcon';
import { capitalizeWords, formatHourLabel } from '../utils/formatters';

export function HourlyForecast({ hourly = [], units = 'metric' }) {
  const tempSymbol = units === 'imperial' ? '°F' : '°C';

  return (
    <section className="glass-card fade-in-up" aria-label="Hourly forecast">
      <div className="section-header">
        <div>
          <h3 className="section-title">Upcoming Hourly Forecast</h3>
          <p className="section-subtitle">Next 24 hours in 3-hour forecast intervals</p>
        </div>
        <span className="section-badge">
          <Clock3 size={14} />
          24h Outlook
        </span>
      </div>

      {hourly.length === 0 ? (
        <p className="empty-inline-text">Hourly forecast intervals are unavailable for this location.</p>
      ) : (
        <div className="hourly-scroll">
          {hourly.map((slot, index) => (
            <article
              key={slot.dt}
              className={`hourly-card ${index === 0 ? 'is-next' : ''}`}
            >
              <span className="hourly-time">
                {index === 0 ? 'Next' : formatHourLabel(slot.dt, slot.timezoneOffset)}
              </span>

              <div className="hourly-icon">
                <WeatherIcon
                  conditionId={slot.condition?.id}
                  iconCode={slot.condition?.icon}
                  size={30}
                />
              </div>

              <span className="hourly-temp">
                {slot.temp}
                {tempSymbol}
              </span>

              <span className="hourly-desc">
                {capitalizeWords(slot.condition?.description || slot.condition?.main)}
              </span>

              <span className="hourly-pop" title="Precipitation probability">
                <Droplets size={12} />
                {slot.pop}%
              </span>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
