const express = require('express');
const cors = require('cors');
const { env, isApiKeyConfigured, getActiveProvider } = require('./src/config/env');
const weatherRoutes = require('./src/routes/weatherRoutes');
const { notFoundHandler, errorHandler } = require('./src/middleware/errorHandler');

const app = express();

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no origin (curl, Postman, server-to-server) or matching configured client origins
      if (!origin || env.clientOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS policy blocked origin: ${origin}`));
    },
    methods: ['GET'],
  })
);

app.use(express.json());

// Basic security headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  next();
});

app.get('/', (_req, res) => {
  res.json({
    name: 'WeatherWise API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      dashboard: '/api/weather/dashboard?city=London&units=metric',
      current: '/api/weather/current?city=London&units=metric',
      forecast: '/api/weather/forecast?city=London&units=metric',
      search: '/api/weather/search?q=London',
    },
  });
});

app.use('/api', weatherRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

if (require.main === module) {
  app.listen(env.port, () => {
    const provider = getActiveProvider();
    console.log(
      `WeatherWise API server running on http://localhost:${env.port} (provider: ${provider})`
    );
    if (provider === 'open-meteo' && !isApiKeyConfigured()) {
      console.log(
        '[Info] OPENWEATHER_API_KEY is not set; using live Open-Meteo weather data (no API key required).'
      );
    }
  });
}

module.exports = app;
