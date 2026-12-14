import { CalendarDays, Droplets, Wind } from 'lucide-react';
import { WeatherIcon } from './WeatherIcon';
import { capitalizeWords, formatForecastDay } from '../utils/formatters';

export function FiveDayForecast({ daily = [], units = 'metric' }) {
  const tempSymbol = units === 'imperial' ? '°F' : '°C';

  // Compute global min/max across the 5 days for proportional range bars
  const allMins = daily.map((d) => d.tempMin);
  const allMaxs = daily.map((d) => d.tempMax);
  const weekMin = allMins.length ? Math.min(...allMins) : 0;
  const weekMax = allMaxs.length ? Math.max(...allMaxs) : 1;
  const totalSpan = Math.max(weekMax - weekMin, 1);

  return (
    <section className="glass-card fade-in-up" aria-label="Five-day forecast">
      <div className="section-header">
        <div>
          <h3 className="section-title">5-Day Weather Forecast</h3>
          <p className="section-subtitle">Daily temperature range and expected sky conditions</p>
        </div>
        <span className="section-badge">
          <CalendarDays size={14} />
          5 Days
        </span>
      </div>

      {daily.length === 0 ? (
        <p className="empty-inline-text">5-day forecast data is unavailable for this location.</p>
      ) : (
        <div className="daily-list">
          {daily.map((day, index) => {
            const { weekday, shortDate } = formatForecastDay(day.date);
            const leftPct = ((day.tempMin - weekMin) / totalSpan) * 100;
            const widthPct = Math.max(((day.tempMax - day.tempMin) / totalSpan) * 100, 12);

            return (
              <article key={day.date} className="daily-row">
                <div className="daily-day-col">
                  <span className="daily-weekday">{index === 0 ? 'Today' : weekday}</span>
                  <span className="daily-date">{shortDate}</span>
                </div>

                <div className="daily-condition-col">
                  <WeatherIcon
                    conditionId={day.condition?.id}
                    iconCode={day.condition?.icon}
                    size={26}
                  />
                  <div className="daily-cond-text">
                    <span className="daily-cond-main">{day.condition?.main}</span>
                    <span className="daily-cond-desc">
                      {capitalizeWords(day.condition?.description)}
                    </span>
                  </div>
                </div>

                <div className="daily-meta-col">
                  <span className="meta-chip" title="Max precipitation chance">
                    <Droplets size={13} />
                    {day.pop}%
                  </span>
                  <span className="meta-chip hide-xs" title="Peak wind speed">
                    <Wind size={13} />
                    {day.windSpeed} {day.windUnit}
                  </span>
                </div>

                <div className="daily-temp-col">
                  <span className="temp-low">{day.tempMin}{tempSymbol}</span>
                  <div className="temp-bar-track" aria-hidden="true">
                    <div
                      className="temp-bar-fill"
                      style={{
                        left: `${leftPct}%`,
                        width: `${Math.min(widthPct, 100 - leftPct)}%`,
                      }}
                    />
                  </div>
                  <span className="temp-high">{day.tempMax}{tempSymbol}</span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
