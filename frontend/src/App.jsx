import { useCallback, useEffect, useState } from 'react';
import { Header } from './components/Header';
import { FavoriteCities } from './components/FavoriteCities';
import { CurrentWeatherCard } from './components/CurrentWeatherCard';
import { LiveMetricsGrid } from './components/LiveMetricsGrid';
import { HourlyForecast } from './components/HourlyForecast';
import { FiveDayForecast } from './components/FiveDayForecast';
import { ActivityPlanner } from './components/ActivityPlanner';
import { WeatherAlerts } from './components/WeatherAlerts';
import { LoadingSkeleton } from './components/LoadingSkeleton';
import { EmptyState } from './components/EmptyState';
import {
  fetchDashboardByCity,
  fetchDashboardByCoords,
} from './services/weatherApi';
import {
  loadFavorites,
  saveFavorites,
  loadTheme,
  saveTheme,
  loadUnits,
  saveUnits,
  loadLastCity,
  saveLastCity,
} from './utils/storage';

function makeCityKey(city, country) {
  return `${(city || '').trim().toLowerCase()}|${(country || '').trim().toLowerCase()}`;
}

export default function App() {
  const [theme, setTheme] = useState(() => loadTheme());
  const [units, setUnits] = useState(() => loadUnits());
  const [favorites, setFavorites] = useState(() => loadFavorites());

  const [dashboard, setDashboard] = useState(null);
  const [activeRequest, setActiveRequest] = useState(() => {
    const savedCity = loadLastCity();
    return savedCity ? { type: 'city', city: savedCity } : null;
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveFavorites(favorites);
  }, [favorites]);

  useEffect(() => {
    saveUnits(units);
  }, [units]);

  const loadWeather = useCallback(async (requestSpec, targetUnits) => {
    if (!requestSpec) return;

    setIsLoading(true);
    setError(null);
    setNotice('');

    try {
      const data =
        requestSpec.type === 'coords'
          ? await fetchDashboardByCoords(
              requestSpec.lat,
              requestSpec.lon,
              targetUnits,
              requestSpec.label || ''
            )
          : await fetchDashboardByCity(requestSpec.city, targetUnits);

      setDashboard(data);
      const label = [data.current.city, data.current.country].filter(Boolean).join(', ');
      saveLastCity(label);
    } catch (err) {
      setError({
        message: err.message || 'Could not retrieve weather data.',
        code: err.code || 'API_ERROR',
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load previously searched city on initial mount if present in LocalStorage
  useEffect(() => {
    if (activeRequest) {
      loadWeather(activeRequest, units);
    }
    // Intentionally run once on mount for initial persisted city
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSearchCity(cityName) {
    const nextRequest = { type: 'city', city: cityName };
    setActiveRequest(nextRequest);
    loadWeather(nextRequest, units);
  }

  function handleSelectCoords(lat, lon, label) {
    const nextRequest = { type: 'coords', lat, lon, label };
    setActiveRequest(nextRequest);
    loadWeather(nextRequest, units);
  }

  function handleToggleUnits(nextUnits) {
    setUnits(nextUnits);
    if (activeRequest) {
      loadWeather(activeRequest, nextUnits);
    }
  }

  function handleToggleTheme() {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }

  function handleUseCurrentLocation() {
    if (!navigator.geolocation) {
      setNotice('Geolocation is not supported by your browser. Please search by city name.');
      return;
    }

    setIsLocating(true);
    setNotice('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false);
        const { latitude, longitude } = position.coords;
        handleSelectCoords(latitude, longitude, 'Current Location');
      },
      (geoError) => {
        setIsLocating(false);
        if (geoError.code === geoError.PERMISSION_DENIED) {
          setNotice('Location access was denied. You can search any city using the search bar.');
        } else {
          setNotice('Unable to determine your location right now. Please search by city name.');
        }
      },
      { timeout: 10000, maximumAge: 300000 }
    );
  }

  const currentWeather = dashboard?.current || null;
  const activeCityKey = currentWeather
    ? makeCityKey(currentWeather.city, currentWeather.country)
    : '';

  const isCurrentFavorite = Boolean(
    activeCityKey && favorites.some((fav) => fav.key === activeCityKey)
  );

  function handleToggleFavorite() {
    if (!currentWeather) return;

    const key = makeCityKey(currentWeather.city, currentWeather.country);
    const label = [currentWeather.city, currentWeather.country]
      .filter(Boolean)
      .join(', ');

    setFavorites((prev) => {
      if (prev.some((item) => item.key === key)) {
        return prev.filter((item) => item.key !== key);
      }

      const nextItem = {
        key,
        city: currentWeather.city,
        country: currentWeather.country,
        label,
        lat: currentWeather.coordinates?.lat ?? null,
        lon: currentWeather.coordinates?.lon ?? null,
      };
      return [nextItem, ...prev];
    });
  }

  function handleSelectFavorite(fav) {
    if (typeof fav.lat === 'number' && typeof fav.lon === 'number') {
      handleSelectCoords(fav.lat, fav.lon, fav.label);
    } else {
      handleSearchCity(fav.label || fav.city);
    }
  }

  function handleRemoveFavorite(key) {
    setFavorites((prev) => prev.filter((item) => item.key !== key));
  }

  return (
    <div className="app-shell">
      <div className="ambient-orb orb-1" aria-hidden="true" />
      <div className="ambient-orb orb-2" aria-hidden="true" />

      <div className="app-container">
        <Header
          theme={theme}
          onToggleTheme={handleToggleTheme}
          units={units}
          onToggleUnits={handleToggleUnits}
          onSearchCity={handleSearchCity}
          onSelectCoords={handleSelectCoords}
          onUseCurrentLocation={handleUseCurrentLocation}
          isLoading={isLoading}
          isLocating={isLocating}
        />

        <FavoriteCities
          favorites={favorites}
          activeCityKey={activeCityKey}
          onSelectFavorite={handleSelectFavorite}
          onRemoveFavorite={handleRemoveFavorite}
          isLoading={isLoading}
        />

        {notice && (
          <div className="notice-banner glass-panel fade-in-up" role="status">
            <span>{notice}</span>
            <button
              type="button"
              className="notice-dismiss"
              onClick={() => setNotice('')}
              aria-label="Dismiss notice"
            >
              Dismiss
            </button>
          </div>
        )}

        <main className="main-content">
          {isLoading ? (
            <LoadingSkeleton />
          ) : error || !dashboard ? (
            <EmptyState
              error={error}
              onSelectCity={handleSearchCity}
              onRetry={
                activeRequest ? () => loadWeather(activeRequest, units) : null
              }
            />
          ) : (
            <div className="dashboard-stack">
              <WeatherAlerts
                alertsInfo={dashboard.alertsInfo}
                timezoneOffset={currentWeather.timezoneOffset}
              />

              <div className="primary-grid">
                <CurrentWeatherCard
                  weather={currentWeather}
                  isFavorite={isCurrentFavorite}
                  onToggleFavorite={handleToggleFavorite}
                />
                <LiveMetricsGrid weather={currentWeather} />
              </div>

              <HourlyForecast
                hourly={dashboard.hourly}
                units={currentWeather.units}
              />

              <div className="secondary-grid">
                <FiveDayForecast
                  daily={dashboard.daily}
                  units={currentWeather.units}
                />
                <ActivityPlanner weather={currentWeather} />
              </div>
            </div>
          )}
        </main>

        <footer className="app-footer">
          <p>
            WeatherWise • Powered by OpenWeather API • Favorites and theme preferences saved locally in your browser
          </p>
        </footer>
      </div>
    </div>
  );
}
