const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const axios = require('axios');
const app = require('../server');

function requestJson(server, path) {
  return new Promise((resolve, reject) => {
    const address = server.address();
    const req = http.get(
      {
        hostname: '127.0.0.1',
        port: address.port,
        path,
      },
      (res) => {
        let body = '';
        res.on('data', (chunk) => {
          body += chunk;
        });
        res.on('end', () => {
          try {
            resolve({
              status: res.statusCode,
              body: JSON.parse(body),
            });
          } catch (err) {
            reject(err);
          }
        });
      }
    );
    req.on('error', reject);
  });
}

test('WeatherWise Backend API Suite', async (t) => {
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });

  t.after(() => new Promise((resolve) => server.close(resolve)));

  await t.test('GET / returns API index metadata', async () => {
    const res = await requestJson(server, '/');
    assert.equal(res.status, 200);
    assert.equal(res.body.name, 'WeatherWise API');
    assert.ok(res.body.endpoints.dashboard);
  });

  await t.test('GET /api/health returns healthy status', async () => {
    const res = await requestJson(server, '/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.status, 'ok');
    assert.equal(typeof res.body.apiKeyConfigured, 'boolean');
  });

  await t.test('GET /api/weather/dashboard validates empty city input', async () => {
    const res = await requestJson(server, '/api/weather/dashboard?city=');
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, 'INVALID_CITY');
  });

  await t.test('GET /api/weather/dashboard validates invalid characters in city', async () => {
    const res = await requestJson(server, '/api/weather/dashboard?city=%3Cscript%3E');
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, 'INVALID_CITY');
  });

  await t.test('GET /api/weather/dashboard validates units parameter', async () => {
    const res = await requestJson(server, '/api/weather/dashboard?city=London&units=kelvin');
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, 'INVALID_UNITS');
  });

  await t.test('GET /api/weather/dashboard validates out-of-range coordinates', async () => {
    const res = await requestJson(server, '/api/weather/dashboard?lat=999&lon=10');
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, 'INVALID_COORDINATES');
  });

  await t.test('GET /api/weather/search validates short search query', async () => {
    const res = await requestJson(server, '/api/weather/search?q=a');
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, 'INVALID_CITY');
  });

  await t.test('GET /api/unknown-route returns 404 ROUTE_NOT_FOUND', async () => {
    const res = await requestJson(server, '/api/does-not-exist');
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, 'ROUTE_NOT_FOUND');
  });

  await t.test('GET /api/weather/current returns 503 API_KEY_MISSING when openweather provider has no key', async () => {
    const envModule = require('../src/config/env');
    const prevProvider = envModule.env.weatherProvider;
    const prevKey = envModule.env.openWeatherApiKey;
    envModule.env.weatherProvider = 'openweather';
    envModule.env.openWeatherApiKey = '';

    try {
      const res = await requestJson(server, '/api/weather/current?city=London');
      assert.equal(res.status, 503);
      assert.equal(res.body.success, false);
      assert.equal(res.body.error.code, 'API_KEY_MISSING');
    } finally {
      envModule.env.weatherProvider = prevProvider;
      envModule.env.openWeatherApiKey = prevKey;
    }
  });

  await t.test('GET /api/weather/dashboard normalizes OpenWeather payload and aggregates 5-day forecast', async () => {
    const envModule = require('../src/config/env');
    const originalProvider = envModule.env.weatherProvider;
    const originalKey = envModule.env.openWeatherApiKey;
    const originalCreate = axios.create;

    envModule.env.weatherProvider = 'openweather';
    envModule.env.openWeatherApiKey = 'test_key_for_unit_test_only';

    // Stub axios client get method inside openWeatherService by clearing require cache after stubbing axios.create
    delete require.cache[require.resolve('../src/services/openWeatherService')];
    delete require.cache[require.resolve('../src/controllers/weatherController')];
    delete require.cache[require.resolve('../src/routes/weatherRoutes')];

    axios.create = () => ({
      async get(url) {
        if (url === '/data/2.5/weather') {
          return {
            data: {
              name: 'London',
              sys: { country: 'GB', sunrise: 1700030000, sunset: 1700062000 },
              coord: { lat: 51.5074, lon: -0.1278 },
              timezone: 0,
              dt: 1700045000,
              main: {
                temp: 14.4,
                feels_like: 13.1,
                temp_min: 11.2,
                temp_max: 16.8,
                humidity: 72,
                pressure: 1015,
              },
              visibility: 10000,
              clouds: { all: 40 },
              wind: { speed: 5, deg: 225 },
              weather: [{ id: 802, main: 'Clouds', description: 'scattered clouds', icon: '03d' }],
            },
          };
        }

        if (url === '/data/2.5/forecast') {
          const list = [];
          const baseDt = 1700049600; // 2023-11-15T12:00:00Z
          for (let d = 0; d < 5; d += 1) {
            for (let h = 0; h < 2; h += 1) {
              const dt = baseDt + d * 86400 + h * 10800;
              list.push({
                dt,
                dt_txt: new Date(dt * 1000).toISOString(),
                main: {
                  temp: 12 + d,
                  feels_like: 11 + d,
                  temp_min: 10 + d,
                  temp_max: 16 + d,
                  humidity: 65,
                  pressure: 1014,
                },
                wind: { speed: 4.0 },
                pop: 0.2,
                weather: [{ id: 800, main: 'Clear', description: 'clear sky', icon: '01d' }],
              });
            }
          }
          return {
            data: {
              city: { name: 'London', country: 'GB', timezone: 0 },
              list,
            },
          };
        }

        throw new Error(`Unexpected URL: ${url}`);
      },
    });

    const freshApp = require('../server');
    // Re-bind fresh routes in a dedicated test app
    const express = require('express');
    const testApp = express();
    testApp.use('/api', require('../src/routes/weatherRoutes'));
    const { errorHandler } = require('../src/middleware/errorHandler');
    testApp.use(errorHandler);

    const mockServer = await new Promise((resolve) => {
      const s = testApp.listen(0, '127.0.0.1', () => resolve(s));
    });

    try {
      const res = await requestJson(mockServer, '/api/weather/dashboard?city=London&units=metric');
      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.equal(res.body.data.current.city, 'London');
      assert.equal(res.body.data.current.temperature, 14);
      assert.equal(res.body.data.current.wind.speed, 18); // 5 m/s * 3.6 = 18 km/h
      assert.equal(res.body.data.current.wind.unit, 'km/h');
      assert.equal(res.body.data.hourly.length, 8);
      assert.equal(res.body.data.daily.length, 5);
      assert.equal(res.body.data.alertsInfo.supported, false);
      assert.deepEqual(res.body.data.alertsInfo.alerts, []);
    } finally {
      await new Promise((resolve) => mockServer.close(resolve));
      envModule.env.weatherProvider = originalProvider;
      envModule.env.openWeatherApiKey = originalKey;
      axios.create = originalCreate;
      void freshApp;
    }
  });
});
