/**
 * Formats a Unix timestamp (seconds) adjusted by OpenWeather's timezoneOffset (seconds).
 */
export function formatCityLocalTime(unixSeconds, timezoneOffset = 0) {
  if (!unixSeconds) return '--:--';
  const date = new Date((unixSeconds + timezoneOffset) * 1000);
  return date.toLocaleTimeString('en-US', {
    timeZone: 'UTC',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatCityLocalDate(unixSeconds, timezoneOffset = 0) {
  if (!unixSeconds) return '';
  const date = new Date((unixSeconds + timezoneOffset) * 1000);
  return date.toLocaleDateString('en-US', {
    timeZone: 'UTC',
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

export function formatHourLabel(unixSeconds, timezoneOffset = 0) {
  if (!unixSeconds) return '--';
  const date = new Date((unixSeconds + timezoneOffset) * 1000);
  return date.toLocaleTimeString('en-US', {
    timeZone: 'UTC',
    hour: 'numeric',
    hour12: true,
  });
}

export function formatForecastDay(dateString) {
  if (!dateString) return { weekday: '', shortDate: '' };
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return {
    weekday: date.toLocaleDateString('en-US', {
      timeZone: 'UTC',
      weekday: 'short',
    }),
    fullWeekday: date.toLocaleDateString('en-US', {
      timeZone: 'UTC',
      weekday: 'long',
    }),
    shortDate: date.toLocaleDateString('en-US', {
      timeZone: 'UTC',
      month: 'short',
      day: 'numeric',
    }),
  };
}

export function formatWindDirection(deg) {
  if (typeof deg !== 'number') return 'N/A';
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(((deg % 360) / 45)) % 8;
  return directions[index];
}

export function formatVisibility(meters, units = 'metric') {
  if (typeof meters !== 'number') return 'N/A';
  if (units === 'imperial') {
    const miles = meters / 1609.34;
    return `${miles.toFixed(1)} mi`;
  }
  const km = meters / 1000;
  return `${km.toFixed(1)} km`;
}

export function capitalizeWords(text) {
  if (!text) return '';
  return text.replace(/\b\w/g, (char) => char.toUpperCase());
}
