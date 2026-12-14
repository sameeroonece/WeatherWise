const openWeatherService = require('../services/openWeatherService');
const openMeteoService = require('../services/openMeteoService');
const { isApiKeyConfigured, getActiveProvider } = require('../config/env');

function getService() {
  return getActiveProvider() === 'openweather'
    ? openWeatherService
    : openMeteoService;
}

async function getHealth(_req, res) {
  res.json({
    success: true,
    status: 'ok',
    service: 'WeatherWise API',
    provider: getActiveProvider(),
    apiKeyConfigured: isApiKeyConfigured(),
    timestamp: new Date().toISOString(),
  });
}

async function getCurrentWeather(req, res, next) {
  try {
    const data = await getService().getCurrentWeather(req.validatedQuery);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function getForecast(req, res, next) {
  try {
    const data = await getService().getForecast(req.validatedQuery);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function getDashboard(req, res, next) {
  try {
    const data = await getService().getDashboardWeather(req.validatedQuery);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function searchCities(req, res, next) {
  try {
    const data = await getService().searchCities(req.validatedSearch.q);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getHealth,
  getCurrentWeather,
  getForecast,
  getDashboard,
  searchCities,
};
