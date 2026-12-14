const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const PLACEHOLDER_KEYS = new Set([
  '',
  'your_openweather_api_key_here',
  'your_api_key_here',
  'replace_me',
]);

const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientOrigins: (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  weatherProvider: (process.env.WEATHER_PROVIDER || 'auto').trim().toLowerCase(),
  openWeatherApiKey: (process.env.OPENWEATHER_API_KEY || '').trim(),
  openWeatherEnableAlerts:
    String(process.env.OPENWEATHER_ENABLE_ALERTS || 'false').toLowerCase() === 'true',
};

/**
 * Checks whether a real OpenWeather API key has been configured.
 */
function isApiKeyConfigured() {
  return Boolean(
    env.openWeatherApiKey && !PLACEHOLDER_KEYS.has(env.openWeatherApiKey.toLowerCase())
  );
}

/**
 * Resolves active weather provider:
 * - 'openweather' if explicitly requested or if OpenWeather API key is configured
 * - 'open-meteo' otherwise when WEATHER_PROVIDER=auto or open-meteo
 */
function getActiveProvider() {
  if (env.weatherProvider === 'openweather') return 'openweather';
  if (env.weatherProvider === 'open-meteo') return 'open-meteo';
  return isApiKeyConfigured() ? 'openweather' : 'open-meteo';
}

module.exports = {
  env,
  isApiKeyConfigured,
  getActiveProvider,
};
