import {
  Heart,
  MapPin,
  Sunrise,
  Sunset,
  ArrowUp,
  ArrowDown,
  Clock,
} from 'lucide-react';
import { WeatherIcon } from './WeatherIcon';
import {
  capitalizeWords,
  formatCityLocalDate,
  formatCityLocalTime,
} from '../utils/formatters';

export function CurrentWeatherCard({
  weather,
  isFavorite,
  onToggleFavorite,
}) {
  if (!weather) return null;

  const tempSymbol = weather.units === 'imperial' ? '°F' : '°C';
  const localTime = formatCityLocalTime(weather.timestamp, weather.timezoneOffset);
  const localDate = formatCityLocalDate(weather.timestamp, weather.timezoneOffset);
  const sunriseTime = formatCityLocalTime(weather.sunrise, weather.timezoneOffset);
  const sunsetTime = formatCityLocalTime(weather.sunset, weather.timezoneOffset);

  return (
    <section className="current-hero glass-card fade-in-up" aria-label="Current weather">
      <div className="hero-top-row">
        <div className="location-meta">
          <div className="location-heading">
            <MapPin size={20} className="accent-icon" />
            <h2>
              {weather.city}
              {weather.country ? `, ${weather.country}` : ''}
            </h2>
          </div>
          <div className="local-datetime">
            <span>{localDate}</span>
            <span className="dot-sep" aria-hidden="true">•</span>
            <span className="inline-meta">
              <Clock size={14} />
              Local time {localTime}
            </span>
          </div>
        </div>

        <button
          type="button"
          className={`favorite-action-btn ${isFavorite ? 'saved' : ''}`}
          onClick={onToggleFavorite}
          aria-pressed={isFavorite}
        >
          <Heart size={16} fill={isFavorite ? 'currentColor' : 'none'} />
          <span>{isFavorite ? 'Saved' : 'Save City'}</span>
        </button>
      </div>

      <div className="hero-main-row">
        <div className="hero-temp-block">
          <div className="hero-icon-wrap float-gentle">
            <WeatherIcon
              conditionId={weather.condition?.id}
              iconCode={weather.condition?.icon}
              size={76}
            />
          </div>
          <div>
            <div className="hero-temp">
              {weather.temperature}
              <span className="hero-unit">{tempSymbol}</span>
            </div>
            <p className="hero-condition">
              {capitalizeWords(weather.condition?.description || weather.condition?.main)}
            </p>
          </div>
        </div>

        <div className="hero-highlights">
          <div className="highlight-pill">
            <ArrowUp size={15} className="high-icon" />
            <span>High {weather.tempMax}{tempSymbol}</span>
          </div>
          <div className="highlight-pill">
            <ArrowDown size={15} className="low-icon" />
            <span>Low {weather.tempMin}{tempSymbol}</span>
          </div>
          <div className="highlight-pill">
            <Sunrise size={15} className="sun-accent" />
            <span>Sunrise {sunriseTime}</span>
          </div>
          <div className="highlight-pill">
            <Sunset size={15} className="sunset-accent" />
            <span>Sunset {sunsetTime}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
