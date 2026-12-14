import { CloudSun, LocateFixed, Sun, Moon } from 'lucide-react';
import { SearchBar } from './SearchBar';

export function Header({
  theme,
  onToggleTheme,
  units,
  onToggleUnits,
  onSearchCity,
  onSelectCoords,
  onUseCurrentLocation,
  isLoading,
  isLocating,
}) {
  return (
    <header className="app-header glass-panel">
      <div className="brand-group">
        <div className="brand-logo" aria-hidden="true">
          <CloudSun size={26} />
        </div>
        <div>
          <h1 className="brand-title">WeatherWise</h1>
          <p className="brand-subtitle">Smart Weather Forecast &amp; Activity Planner</p>
        </div>
      </div>

      <div className="header-search-area">
        <SearchBar
          onSearchCity={onSearchCity}
          onSelectCoords={onSelectCoords}
          isLoading={isLoading}
        />
      </div>

      <div className="header-controls">
        <button
          type="button"
          className="control-pill"
          onClick={onUseCurrentLocation}
          disabled={isLoading || isLocating}
          title="Detect my current location"
          aria-label="Use my current location"
        >
          <LocateFixed size={16} className={isLocating ? 'spin' : ''} />
          <span className="hide-sm">{isLocating ? 'Locating...' : 'My Location'}</span>
        </button>

        <div className="unit-toggle" role="group" aria-label="Temperature unit">
          <button
            type="button"
            className={`unit-btn ${units === 'metric' ? 'active' : ''}`}
            onClick={() => units !== 'metric' && onToggleUnits('metric')}
            disabled={isLoading}
          >
            °C
          </button>
          <button
            type="button"
            className={`unit-btn ${units === 'imperial' ? 'active' : ''}`}
            onClick={() => units !== 'imperial' && onToggleUnits('imperial')}
            disabled={isLoading}
          >
            °F
          </button>
        </div>

        <button
          type="button"
          className="theme-toggle-btn"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}
