const axios = require('axios');
const { AppError } = require('../middleware/errorHandler');

const geoClient = axios.create({
  baseURL: 'https://geocoding-api.open-meteo.com/v1',
  timeout: 10000,
});

const forecastClient = axios.create({
  baseURL: 'https://api.open-meteo.com/v1',
  timeout: 10000,
});

/**
 * Maps WMO weather interpretation codes from Open-Meteo to OpenWeather-compatible
 * condition objects so icons and activity suggestions remain consistent.
 */
function mapWmoCode(code, isDay = 1) {
  const suffix = isDay ? 'd' : 'n';

  if (code === 0) {
    return { id: 800, main: 'Clear', description: 'clear sky', icon: `01${suffix}` };
  }
  if (code === 1) {
    return { id: 801, main: 'Clouds', description: 'mainly clear', icon: `02${suffix}` };
  }
  if (code === 2) {
    return { id: 802, main: 'Clouds', description: 'partly cloudy', icon: `03${suffix}` };
  }
  if (code === 3) {
    return { id: 804, main: 'Clouds', description: 'overcast clouds', icon: `04${suffix}` };
  }
  if (code === 45 || code === 48) {
    return { id: 741, main: 'Fog', description: 'foggy mist', icon: `50${suffix}` };
  }
  if ([51, 53, 55, 56, 57].includes(code)) {
    return { id: 300, main: 'Drizzle', description: 'light drizzle', icon: `09${suffix}` };
  }
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
    const desc =
      code === 65 || code === 82
        ? 'heavy rain'
        : code === 63 || code === 81
        ? 'moderate rain'
        : 'light rain';
    return { id: 500, main: 'Rain', description: desc, icon: `10${suffix}` };
  }
  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return { id: 601, main: 'Snow', description: 'snowfall', icon: `13${suffix}` };
  }
  if ([95, 96, 99].includes(code)) {
    return { id: 200, main: 'Thunderstorm', description: 'thunderstorm', icon: `11${suffix}` };
  }

  return { id: 802, main: 'Clouds', description: 'cloudy', icon: `03${suffix}` };
}

function handleUpstreamError(err) {
  if (err instanceof AppError) {
    throw err;
  }
  if (err.code === 'ECONNABORTED') {
    throw new AppError(504, 'UPSTREAM_TIMEOUT', 'Weather service timed out. Please try again.');
  }
  throw new AppError(
    502,
    'UPSTREAM_NETWORK_ERROR',
    'Unable to reach the weather data provider. Please check internet connectivity.'
  );
}

async function resolveLocation(query) {
  if (query.mode === 'coords') {
    if (query.label && query.label !== 'Current Location') {
      const parts = query.label.split(',').map((p) => p.trim()).filter(Boolean);
      return {
        name: parts[0] || query.label,
        country: parts.length > 1 ? parts[parts.length - 1] : '',
        lat: query.lat,
        lon: query.lon,
      };
    }

    // Attempt lightweight reverse geocoding for coordinates (e.g., My Location button)
    try {
      const rev = await axios.get(
        'https://api.bigdatacloud.net/data/reverse-geocode-client',
        {
          params: {
            latitude: query.lat,
            longitude: query.lon,
            localityLanguage: 'en',
          },
          timeout: 3500,
        }
      );
      const city =
        rev.data?.city ||
        rev.data?.locality ||
        rev.data?.principalSubdivision ||
        'Current Location';
      const country = rev.data?.countryCode || '';
      return { name: city, country, lat: query.lat, lon: query.lon };
    } catch {
      return {
        name: query.label || 'Current Location',
        country: '',
        lat: query.lat,
        lon: query.lon,
      };
    }
  }

  // Open-Meteo geocoding expects clean city name (e.g., strip ", GB" suffix if typed)
  const cleanName = query.city.split(',')[0].trim();

  try {
    const response = await geoClient.get('/search', {
      params: {
        name: cleanName,
        count: 5,
        language: 'en',
        format: 'json',
      },
    });

    const results = Array.isArray(response.data?.results) ? response.data.results : [];
    if (results.length === 0) {
      throw new AppError(
        404,
        'CITY_NOT_FOUND',
        'City not found. Check the spelling or try another nearby city.'
      );
    }

    // If user typed "City, CC", try to match country code if provided
    const parts = query.city.split(',').map((p) => p.trim().toLowerCase());
    let chosen = results[0];
    if (parts.length > 1 && parts[1]) {
      const countryHint = parts[1];
      const match = results.find(
        (r) =>
          (r.country_code || '').toLowerCase() === countryHint ||
          (r.country || '').toLowerCase() === countryHint
      );
      if (match) chosen = match;
    }

    return {
      name: chosen.name,
      country: chosen.country_code || chosen.country || '',
      lat: chosen.latitude,
      lon: chosen.longitude,
    };
  } catch (err) {
    return handleUpstreamError(err);
  }
}

async function fetchRawOpenMeteo(lat, lon, units) {
  try {
    const response = await forecastClient.get('/forecast', {
      params: {
        latitude: lat,
        longitude: lon,
        current: [
          'temperature_2m',
          'relative_humidity_2m',
          'apparent_temperature',
          'is_day',
          'weather_code',
          'cloud_cover',
          'surface_pressure',
          'wind_speed_10m',
          'wind_direction_10m',
        ].join(','),
        hourly: [
          'temperature_2m',
          'apparent_temperature',
          'relative_humidity_2m',
          'precipitation_probability',
          'weather_code',
          'surface_pressure',
          'wind_speed_10m',
          'visibility',
          'is_day',
        ].join(','),
        daily: [
          'weather_code',
          'temperature_2m_max',
          'temperature_2m_min',
          'sunrise',
          'sunset',
          'precipitation_probability_max',
          'wind_speed_10m_max',
        ].join(','),
        temperature_unit: units === 'imperial' ? 'fahrenheit' : 'celsius',
        wind_speed_unit: units === 'imperial' ? 'mph' : 'kmh',
        timeformat: 'unixtime',
        timezone: 'auto',
        forecast_days: 5,
      },
    });
    return response.data;
  } catch (err) {
    return handleUpstreamError(err);
  }
}

function buildCurrentFromOpenMeteo(location, raw, units) {
  const cur = raw.current;
  const daily = raw.daily || {};
  const hourly = raw.hourly || {};
  const timezoneOffset = raw.utc_offset_seconds || 0;

  // Find current hour visibility if available
  let visibility = null;
  if (Array.isArray(hourly.time) && Array.isArray(hourly.visibility)) {
    const idx = hourly.time.findIndex((t) => t >= cur.time);
    const visIdx = idx >= 0 ? idx : 0;
    if (typeof hourly.visibility[visIdx] === 'number') {
      visibility = hourly.visibility[visIdx];
    }
  }

  return {
    city: location.name,
    country: location.country,
    coordinates: {
      lat: location.lat,
      lon: location.lon,
    },
    timezoneOffset,
    timestamp: cur.time,
    sunrise: Array.isArray(daily.sunrise) ? daily.sunrise[0] : null,
    sunset: Array.isArray(daily.sunset) ? daily.sunset[0] : null,
    units,
    temperature: Math.round(cur.temperature_2m),
    feelsLike: Math.round(cur.apparent_temperature),
    tempMin: Array.isArray(daily.temperature_2m_min)
      ? Math.round(daily.temperature_2m_min[0])
      : Math.round(cur.temperature_2m),
    tempMax: Array.isArray(daily.temperature_2m_max)
      ? Math.round(daily.temperature_2m_max[0])
      : Math.round(cur.temperature_2m),
    humidity: Math.round(cur.relative_humidity_2m),
    pressure: Math.round(cur.surface_pressure),
    visibility,
    clouds: Math.round(cur.cloud_cover ?? 0),
    wind: {
      speed: Math.round((cur.wind_speed_10m || 0) * 10) / 10,
      unit: units === 'imperial' ? 'mph' : 'km/h',
      deg: typeof cur.wind_direction_10m === 'number' ? cur.wind_direction_10m : null,
    },
    condition: mapWmoCode(cur.weather_code, cur.is_day),
  };
}

function buildHourlyFromOpenMeteo(raw, units) {
  const hourly = raw.hourly || {};
  const currentTime = raw.current?.time || 0;
  const timezoneOffset = raw.utc_offset_seconds || 0;
  const times = Array.isArray(hourly.time) ? hourly.time : [];

  const startIdx = Math.max(
    times.findIndex((t) => t >= currentTime),
    0
  );

  const items = [];
  // Sample every 3 hours for 8 cards (24-hour outlook) to match dashboard layout
  for (let i = startIdx; i < times.length && items.length < 8; i += 3) {
    const dt = times[i];
    items.push({
      dt,
      dtTxt: new Date(dt * 1000).toISOString(),
      timezoneOffset,
      temp: Math.round(hourly.temperature_2m[i]),
      feelsLike: Math.round(hourly.apparent_temperature[i]),
      humidity: Math.round(hourly.relative_humidity_2m[i]),
      pressure: Math.round(hourly.surface_pressure[i]),
      windSpeed: Math.round((hourly.wind_speed_10m[i] || 0) * 10) / 10,
      windUnit: units === 'imperial' ? 'mph' : 'km/h',
      pop: Math.round(hourly.precipitation_probability?.[i] ?? 0),
      condition: mapWmoCode(hourly.weather_code[i], hourly.is_day?.[i] ?? 1),
    });
  }

  return items;
}

function buildDailyFromOpenMeteo(raw, units) {
  const daily = raw.daily || {};
  const hourly = raw.hourly || {};
  const timezoneOffset = raw.utc_offset_seconds || 0;
  const times = Array.isArray(daily.time) ? daily.time : [];

  return times.slice(0, 5).map((dt, index) => {
    const localDateStr = new Date((dt + timezoneOffset) * 1000)
      .toISOString()
      .slice(0, 10);

    // Compute average daily humidity from hourly samples if available
    let avgHumidity = 60;
    if (Array.isArray(hourly.time) && Array.isArray(hourly.relative_humidity_2m)) {
      const daySamples = [];
      for (let h = 0; h < hourly.time.length; h += 1) {
        const hDateStr = new Date((hourly.time[h] + timezoneOffset) * 1000)
          .toISOString()
          .slice(0, 10);
        if (hDateStr === localDateStr) {
          daySamples.push(hourly.relative_humidity_2m[h]);
        }
      }
      if (daySamples.length > 0) {
        avgHumidity = Math.round(
          daySamples.reduce((sum, val) => sum + val, 0) / daySamples.length
        );
      }
    }

    return {
      date: localDateStr,
      dt,
      timezoneOffset,
      tempMin: Math.round(daily.temperature_2m_min[index]),
      tempMax: Math.round(daily.temperature_2m_max[index]),
      avgHumidity,
      windSpeed: Math.round((daily.wind_speed_10m_max[index] || 0) * 10) / 10,
      windUnit: units === 'imperial' ? 'mph' : 'km/h',
      pop: Math.round(daily.precipitation_probability_max?.[index] ?? 0),
      condition: mapWmoCode(daily.weather_code[index], 1),
    };
  });
}

async function getCurrentWeather(query) {
  const location = await resolveLocation(query);
  const raw = await fetchRawOpenMeteo(location.lat, location.lon, query.units);
  return buildCurrentFromOpenMeteo(location, raw, query.units);
}

async function getForecast(query) {
  const location = await resolveLocation(query);
  const raw = await fetchRawOpenMeteo(location.lat, location.lon, query.units);
  return {
    city: location.name,
    country: location.country,
    timezoneOffset: raw.utc_offset_seconds || 0,
    units: query.units,
    hourly: buildHourlyFromOpenMeteo(raw, query.units),
    daily: buildDailyFromOpenMeteo(raw, query.units),
  };
}

async function getDashboardWeather(query) {
  const location = await resolveLocation(query);
  const raw = await fetchRawOpenMeteo(location.lat, location.lon, query.units);

  return {
    current: buildCurrentFromOpenMeteo(location, raw, query.units),
    hourly: buildHourlyFromOpenMeteo(raw, query.units),
    daily: buildDailyFromOpenMeteo(raw, query.units),
    alertsInfo: {
      supported: false,
      alerts: [],
      message:
        'Live government weather alerts require OpenWeather One Call 3.0; real-time weather & forecasts are currently served via Open-Meteo.',
    },
    provider: 'open-meteo',
    fetchedAt: new Date().toISOString(),
  };
}

async function searchCities(searchText) {
  try {
    const response = await geoClient.get('/search', {
      params: {
        name: searchText,
        count: 5,
        language: 'en',
        format: 'json',
      },
    });

    const results = Array.isArray(response.data?.results) ? response.data.results : [];
    return results.map((place) => ({
      name: place.name,
      state: place.admin1 || '',
      country: place.country_code || place.country || '',
      lat: place.latitude,
      lon: place.longitude,
      label: [place.name, place.admin1, place.country_code || place.country]
        .filter(Boolean)
        .join(', '),
    }));
  } catch (err) {
    return handleUpstreamError(err);
  }
}

module.exports = {
  getCurrentWeather,
  getForecast,
  getDashboardWeather,
  searchCities,
};
