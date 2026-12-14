const { AppError } = require('./errorHandler');

const CITY_PATTERN = /^[\p{L}\p{N}\s,.'-]+$/u;
const VALID_UNITS = new Set(['metric', 'imperial']);

function validateCityString(rawCity) {
  const city = typeof rawCity === 'string' ? rawCity.trim() : '';

  if (!city) {
    throw new AppError(400, 'INVALID_CITY', 'Please enter a city name to search.');
  }

  if (city.length < 2 || city.length > 85) {
    throw new AppError(
      400,
      'INVALID_CITY',
      'City name must be between 2 and 85 characters.'
    );
  }

  if (!CITY_PATTERN.test(city)) {
    throw new AppError(
      400,
      'INVALID_CITY',
      'City name contains invalid characters. Use letters, spaces, commas, or hyphens.'
    );
  }

  return city;
}

/**
 * Validates either ?city=... or ?lat=...&lon=... along with optional ?units=metric|imperial.
 */
function validateLocationQuery(req, _res, next) {
  try {
    const { city, lat, lon, units = 'metric' } = req.query;

    if (!VALID_UNITS.has(units)) {
      throw new AppError(
        400,
        'INVALID_UNITS',
        'Invalid units parameter. Allowed values are "metric" or "imperial".'
      );
    }

    const hasCoordinates = lat !== undefined || lon !== undefined;

    if (hasCoordinates) {
      const parsedLat = Number(lat);
      const parsedLon = Number(lon);

      if (
        lat === '' ||
        lon === '' ||
        !Number.isFinite(parsedLat) ||
        !Number.isFinite(parsedLon) ||
        parsedLat < -90 ||
        parsedLat > 90 ||
        parsedLon < -180 ||
        parsedLon > 180
      ) {
        throw new AppError(
          400,
          'INVALID_COORDINATES',
          'Latitude must be between -90 and 90, and longitude between -180 and 180.'
        );
      }

      const rawLabel = typeof req.query.label === 'string' ? req.query.label.trim().slice(0, 100) : '';

      req.validatedQuery = {
        mode: 'coords',
        lat: parsedLat,
        lon: parsedLon,
        units,
        ...(rawLabel ? { label: rawLabel } : {}),
      };
      return next();
    }

    const validCity = validateCityString(city);
    req.validatedQuery = {
      mode: 'city',
      city: validCity,
      units,
    };
    return next();
  } catch (err) {
    return next(err);
  }
}

/**
 * Validates city autocomplete query (?q=...).
 */
function validateSearchQuery(req, _res, next) {
  try {
    const query = validateCityString(req.query.q);
    req.validatedSearch = { q: query };
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  validateLocationQuery,
  validateSearchQuery,
};
