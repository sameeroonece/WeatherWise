const axios = require('axios');
const { env, isApiKeyConfigured } = require('../config/env');
const { AppError } = require('../middleware/errorHandler');

const openWeatherClient = axios.create({
  baseURL: 'https://api.openweathermap.org',
  timeout: 10000,
});

function ensureApiKey() {
  if (!isApiKeyConfigured()) {
    throw new AppError(
      503,
      'API_KEY_MISSING',
      'OpenWeather API key is not configured on the server. Add a valid OPENWEATHER_API_KEY in backend/.env.'
    );
  }
}

function handleOpenWeatherError(err) {
  if (err instanceof AppError) {
    throw err;
  }

  if (err.response) {
    const { status, data } = err.response;
    const upstreamMsg = data && data.message ? data.message : '';

    if (status === 401) {
      throw new AppError(
        401,
        'API_KEY_INVALID',
        'OpenWeather API rejected the request: invalid or not-yet-activated API key.'
      );
    }

    if (status === 404) {
      throw new AppError(
        404,
        'CITY_NOT_FOUND',
        'City not found. Check the spelling or try including a country code (e.g., "London, GB").'
      );
    }

    if (status === 429) {
      throw new AppError(
        429,
        'RATE_LIMIT_EXCEEDED',
        'OpenWeather API rate limit reached. Please wait a moment and try again.'
      );
    }

    throw new AppError(
      502,
      'UPSTREAM_API_ERROR',
      `Weather provider returned an error (${status}): ${upstreamMsg || 'Unknown error'}`
    );
  }

  if (err.code === 'ECONNABORTED') {
    throw new AppError(
      504,
      'UPSTREAM_TIMEOUT',
      'Weather service timed out. Please try again.'
    );
  }

  throw new AppError(
    502,
    'UPSTREAM_NETWORK_ERROR',
    'Unable to connect to the OpenWeather service. Please check server network connectivity.'
  );
}

function buildLocationParams(query) {
  const params = {
    appid: env.openWeatherApiKey,
    units: query.units,
  };

  if (query.mode === 'coords') {
    params.lat = query.lat;
    params.lon = query.lon;
  } else {
    params.q = query.city;
  }

  return params;
}

function convertWindSpeed(rawSpeed, units) {
  if (typeof rawSpeed !== 'number') return 0;
  // OpenWeather returns m/s for metric and mph for imperial
  if (units === 'metric') {
    return Math.round(rawSpeed * 3.6 * 10) / 10;
  }
  return Math.round(rawSpeed * 10) / 10;
}

function formatCurrentWeather(data, units) {
  const primaryCondition = (data.weather && data.weather[0]) || {
    id: 800,
    main: 'Clear',
    description: 'clear sky',
    icon: '01d',
  };

  return {
    city: data.name,
    country: (data.sys && data.sys.country) || '',
    coordinates: {
      lat: data.coord ? data.coord.lat : null,
      lon: data.coord ? data.coord.lon : null,
    },
    timezoneOffset: data.timezone || 0,
    timestamp: data.dt,
    sunrise: data.sys ? data.sys.sunrise : null,
    sunset: data.sys ? data.sys.sunset : null,
    units,
    temperature: Math.round(data.main.temp),
    feelsLike: Math.round(data.main.feels_like),
    tempMin: Math.round(data.main.temp_min),
    tempMax: Math.round(data.main.temp_max),
    humidity: data.main.humidity,
    pressure: data.main.pressure,
    visibility: typeof data.visibility === 'number' ? data.visibility : null,
    clouds: data.clouds ? data.clouds.all : 0,
    wind: {
      speed: convertWindSpeed(data.wind ? data.wind.speed : 0, units),
      unit: units === 'metric' ? 'km/h' : 'mph',
      deg: data.wind && typeof data.wind.deg === 'number' ? data.wind.deg : null,
    },
    condition: {
      id: primaryCondition.id,
      main: primaryCondition.main,
      description: primaryCondition.description,
      icon: primaryCondition.icon,
    },
  };
}

function formatHourlyItems(list, timezoneOffset, units) {
  return list.slice(0, 8).map((item) => {
    const condition = (item.weather && item.weather[0]) || {
      id: 800,
      main: 'Clear',
      description: 'clear sky',
      icon: '01d',
    };

    return {
      dt: item.dt,
      dtTxt: item.dt_txt,
      timezoneOffset,
      temp: Math.round(item.main.temp),
      feelsLike: Math.round(item.main.feels_like),
      humidity: item.main.humidity,
      pressure: item.main.pressure,
      windSpeed: convertWindSpeed(item.wind ? item.wind.speed : 0, units),
      windUnit: units === 'metric' ? 'km/h' : 'mph',
      pop: Math.round((item.pop || 0) * 100),
      condition: {
        id: condition.id,
        main: condition.main,
        description: condition.description,
        icon: condition.icon,
      },
    };
  });
}

function aggregateDailyForecast(list, timezoneOffset, units) {
  const buckets = new Map();

  for (const item of list) {
    const localMs = (item.dt + timezoneOffset) * 1000;
    const localDate = new Date(localMs);
    const dateKey = localDate.toISOString().slice(0, 10);
    const localHour = localDate.getUTCHours();

    if (!buckets.has(dateKey)) {
      buckets.set(dateKey, []);
    }
    buckets.get(dateKey).push({ item, localHour });
  }

  const daily = [];

  for (const [dateKey, entries] of buckets.entries()) {
    if (daily.length >= 5) break;

    let tempMin = Infinity;
    let tempMax = -Infinity;
    let humiditySum = 0;
    let maxWind = 0;
    let maxPop = 0;
    let representative = entries[0];
    let bestHourDistance = Math.abs(entries[0].localHour - 12);

    for (const entry of entries) {
      const { item, localHour } = entry;
      if (item.main.temp_min < tempMin) tempMin = item.main.temp_min;
      if (item.main.temp_max > tempMax) tempMax = item.main.temp_max;
      humiditySum += item.main.humidity;

      const windSpeed = convertWindSpeed(item.wind ? item.wind.speed : 0, units);
      if (windSpeed > maxWind) maxWind = windSpeed;

      const popPct = Math.round((item.pop || 0) * 100);
      if (popPct > maxPop) maxPop = popPct;

      const distance = Math.abs(localHour - 12);
      if (distance < bestHourDistance) {
        bestHourDistance = distance;
        representative = entry;
      }
    }

    const repCondition = (representative.item.weather &&
      representative.item.weather[0]) || {
      id: 800,
      main: 'Clear',
      description: 'clear sky',
      icon: '01d',
    };

    daily.push({
      date: dateKey,
      dt: representative.item.dt,
      timezoneOffset,
      tempMin: Math.round(tempMin),
      tempMax: Math.round(tempMax),
      avgHumidity: Math.round(humiditySum / entries.length),
      windSpeed: maxWind,
      windUnit: units === 'metric' ? 'km/h' : 'mph',
      pop: maxPop,
      condition: {
        id: repCondition.id,
        main: repCondition.main,
        description: repCondition.description,
        icon: repCondition.icon,
      },
    });
  }

  return daily;
}

/**
 * Fetches real current weather data from OpenWeather /data/2.5/weather.
 */
async function getCurrentWeather(query) {
  ensureApiKey();
  try {
    const response = await openWeatherClient.get('/data/2.5/weather', {
      params: buildLocationParams(query),
    });
    return formatCurrentWeather(response.data, query.units);
  } catch (err) {
    return handleOpenWeatherError(err);
  }
}

/**
 * Fetches real 5-day / 3-hour forecast data from OpenWeather /data/2.5/forecast.
 */
async function getForecast(query) {
  ensureApiKey();
  try {
    const response = await openWeatherClient.get('/data/2.5/forecast', {
      params: buildLocationParams(query),
    });

    const data = response.data;
    const timezoneOffset = data.city ? data.city.timezone : 0;
    const list = Array.isArray(data.list) ? data.list : [];

    return {
      city: data.city ? data.city.name : '',
      country: data.city ? data.city.country : '',
      timezoneOffset,
      units: query.units,
      hourly: formatHourlyItems(list, timezoneOffset, query.units),
      daily: aggregateDailyForecast(list, timezoneOffset, query.units),
    };
  } catch (err) {
    return handleOpenWeatherError(err);
  }
}

/**
 * Optionally fetches real government weather alerts via OpenWeather One Call 3.0.
 * Never fabricates alerts; reports availability honestly.
 */
async function getWeatherAlerts(lat, lon, units) {
  if (!env.openWeatherEnableAlerts) {
    return {
      supported: false,
      alerts: [],
      message:
        'Live government weather alerts require OpenWeather One Call API 3.0 (disabled in server config).',
    };
  }

  if (typeof lat !== 'number' || typeof lon !== 'number') {
    return {
      supported: false,
      alerts: [],
      message: 'Coordinates unavailable to check weather alerts.',
    };
  }

  try {
    const response = await openWeatherClient.get('/data/3.0/onecall', {
      params: {
        lat,
        lon,
        units,
        exclude: 'current,minutely,hourly,daily',
        appid: env.openWeatherApiKey,
      },
    });

    const rawAlerts = Array.isArray(response.data.alerts)
      ? response.data.alerts
      : [];

    const alerts = rawAlerts.map((alert) => ({
      senderName: alert.sender_name || 'Official Weather Authority',
      event: alert.event || 'Weather Alert',
      start: alert.start,
      end: alert.end,
      description: alert.description || '',
      tags: Array.isArray(alert.tags) ? alert.tags : [],
    }));

    return {
      supported: true,
      alerts,
      message:
        alerts.length === 0
          ? 'No active official weather alerts for this location.'
          : `${alerts.length} active weather alert(s) reported.`,
    };
  } catch (err) {
    const status = err.response ? err.response.status : null;
    if (status === 401 || status === 403 || status === 404) {
      return {
        supported: false,
        alerts: [],
        message:
          'Official weather alerts are not supported by the current OpenWeather API subscription.',
      };
    }

    return {
      supported: false,
      alerts: [],
      message: 'Weather alert feed could not be retrieved from the API.',
    };
  }
}

/**
 * Fetches current weather, hourly + 5-day forecast, and real alerts (when supported).
 */
async function getDashboardWeather(query) {
  ensureApiKey();

  const [current, forecast] = await Promise.all([
    getCurrentWeather(query),
    getForecast(query),
  ]);

  const alertsInfo = await getWeatherAlerts(
    current.coordinates.lat,
    current.coordinates.lon,
    query.units
  );

  return {
    current,
    hourly: forecast.hourly,
    daily: forecast.daily,
    alertsInfo,
    fetchedAt: new Date().toISOString(),
  };
}

/**
 * Searches matching city names using OpenWeather Geocoding API.
 */
async function searchCities(searchText) {
  ensureApiKey();
  try {
    const response = await openWeatherClient.get('/geo/1.0/direct', {
      params: {
        q: searchText,
        limit: 5,
        appid: env.openWeatherApiKey,
      },
    });

    const results = Array.isArray(response.data) ? response.data : [];
    return results.map((place) => ({
      name: place.name,
      state: place.state || '',
      country: place.country || '',
      lat: place.lat,
      lon: place.lon,
      label: [place.name, place.state, place.country].filter(Boolean).join(', '),
    }));
  } catch (err) {
    return handleOpenWeatherError(err);
  }
}

module.exports = {
  getCurrentWeather,
  getForecast,
  getDashboardWeather,
  searchCities,
};
