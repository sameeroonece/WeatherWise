const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, code = 'API_ERROR', status = 500) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

async function requestJson(path) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: { Accept: 'application/json' },
    });
  } catch {
    throw new ApiError(
      'Unable to reach the WeatherWise backend server. Ensure the backend is running on port 5000.',
      'NETWORK_ERROR',
      0
    );
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError(
      'Received an invalid response from the server.',
      'INVALID_RESPONSE',
      response.status
    );
  }

  if (!response.ok || !payload?.success) {
    const errInfo = payload?.error || {};
    throw new ApiError(
      errInfo.message || 'Failed to retrieve weather data.',
      errInfo.code || 'API_ERROR',
      response.status
    );
  }

  return payload.data;
}

export function fetchDashboardByCity(city, units = 'metric') {
  const params = new URLSearchParams({ city: city.trim(), units });
  return requestJson(`/weather/dashboard?${params.toString()}`);
}

export function fetchDashboardByCoords(lat, lon, units = 'metric', label = '') {
  const params = new URLSearchParams({
    lat: String(lat),
    lon: String(lon),
    units,
  });
  if (label) {
    params.set('label', label);
  }
  return requestJson(`/weather/dashboard?${params.toString()}`);
}

export function searchCitySuggestions(query) {
  const params = new URLSearchParams({ q: query.trim() });
  return requestJson(`/weather/search?${params.toString()}`);
}

export function fetchBackendHealth() {
  return requestJson('/health');
}
