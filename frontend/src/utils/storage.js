const FAVORITES_KEY = 'weatherwise_favorites_v1';
const THEME_KEY = 'weatherwise_theme_v1';
const UNITS_KEY = 'weatherwise_units_v1';
const LAST_CITY_KEY = 'weatherwise_last_city_v1';

export function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFavorites(favorites) {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadTheme() {
  try {
    const theme = localStorage.getItem(THEME_KEY);
    return theme === 'light' || theme === 'dark' ? theme : 'dark';
  } catch {
    return 'dark';
  }
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadUnits() {
  try {
    const units = localStorage.getItem(UNITS_KEY);
    return units === 'imperial' || units === 'metric' ? units : 'metric';
  } catch {
    return 'metric';
  }
}

export function saveUnits(units) {
  try {
    localStorage.setItem(UNITS_KEY, units);
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadLastCity() {
  try {
    return localStorage.getItem(LAST_CITY_KEY) || '';
  } catch {
    return '';
  }
}

export function saveLastCity(cityLabel) {
  try {
    if (cityLabel) {
      localStorage.setItem(LAST_CITY_KEY, cityLabel);
    }
  } catch {
    // Ignore storage quota errors cleanly
  }
}
