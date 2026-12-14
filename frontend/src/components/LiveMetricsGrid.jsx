import {
  Thermometer,
  Droplets,
  Wind,
  Gauge,
  Eye,
  Cloud,
} from 'lucide-react';
import { formatVisibility, formatWindDirection } from '../utils/formatters';

export function LiveMetricsGrid({ weather }) {
  if (!weather) return null;

  const tempSymbol = weather.units === 'imperial' ? '°F' : '°C';
  const windDir = formatWindDirection(weather.wind?.deg);

  const metrics = [
    {
      id: 'feels-like',
      label: 'Feels Like',
      value: `${weather.feelsLike}${tempSymbol}`,
      subtext:
        weather.feelsLike > weather.temperature
          ? 'Feels warmer than air temp'
          : weather.feelsLike < weather.temperature
          ? 'Feels cooler due to wind/air'
          : 'Matches actual air temp',
      Icon: Thermometer,
    },
    {
      id: 'humidity',
      label: 'Humidity',
      value: `${weather.humidity}%`,
      subtext:
        weather.humidity >= 75
          ? 'Humid air'
          : weather.humidity <= 30
          ? 'Dry air'
          : 'Balanced comfort level',
      Icon: Droplets,
    },
    {
      id: 'wind',
      label: 'Wind Speed',
      value: `${weather.wind?.speed ?? 0} ${weather.wind?.unit || 'km/h'}`,
      subtext: `Direction: ${windDir}`,
      Icon: Wind,
    },
    {
      id: 'pressure',
      label: 'Pressure',
      value: `${weather.pressure} hPa`,
      subtext:
        weather.pressure >= 1018
          ? 'High pressure system'
          : weather.pressure <= 1005
          ? 'Low pressure system'
          : 'Normal atmospheric pressure',
      Icon: Gauge,
    },
    {
      id: 'visibility',
      label: 'Visibility',
      value: formatVisibility(weather.visibility, weather.units),
      subtext: 'Horizontal clarity',
      Icon: Eye,
    },
    {
      id: 'clouds',
      label: 'Cloud Cover',
      value: `${weather.clouds ?? 0}%`,
      subtext: weather.condition?.main || 'Sky coverage',
      Icon: Cloud,
    },
  ];

  return (
    <section className="glass-card fade-in-up" aria-label="Live weather metrics">
      <div className="section-header">
        <div>
          <h3 className="section-title">Live Weather Metrics</h3>
          <p className="section-subtitle">Real-time atmospheric conditions</p>
        </div>
      </div>

      <div className="metrics-grid">
        {metrics.map(({ id, label, value, subtext, Icon }) => (
          <article key={id} className="metric-tile">
            <div className="metric-top">
              <span className="metric-label">{label}</span>
              <span className="metric-icon-box" aria-hidden="true">
                <Icon size={18} />
              </span>
            </div>
            <div className="metric-value">{value}</div>
            <p className="metric-subtext">{subtext}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
