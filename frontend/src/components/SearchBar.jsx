import { useEffect, useRef, useState } from 'react';
import { Search, X, MapPin, Loader2, AlertCircle } from 'lucide-react';
import { searchCitySuggestions } from '../services/weatherApi';

const CITY_PATTERN = /^[\p{L}\p{N}\s,.'-]+$/u;

export function SearchBar({ onSearchCity, onSelectCoords, isLoading }) {
  const [query, setQuery] = useState('');
  const [validationError, setValidationError] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isSearchingSuggestions, setIsSearchingSuggestions] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2 || !CITY_PATTERN.test(trimmed)) {
      setSuggestions([]);
      setShowDropdown(false);
      return undefined;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setIsSearchingSuggestions(true);
      try {
        const results = await searchCitySuggestions(trimmed);
        if (!cancelled) {
          setSuggestions(results);
          setShowDropdown(results.length > 0);
        }
      } catch {
        if (!cancelled) {
          setSuggestions([]);
          setShowDropdown(false);
        }
      } finally {
        if (!cancelled) {
          setIsSearchingSuggestions(false);
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  function validateInput(value) {
    const trimmed = value.trim();
    if (!trimmed) {
      return 'Please enter a city name (e.g., Tokyo, London, New York).';
    }
    if (trimmed.length < 2) {
      return 'City name must be at least 2 characters.';
    }
    if (trimmed.length > 85) {
      return 'City name is too long (maximum 85 characters).';
    }
    if (!CITY_PATTERN.test(trimmed)) {
      return 'Please use valid city characters (letters, spaces, hyphens, or commas).';
    }
    return '';
  }

  function handleSubmit(event) {
    event.preventDefault();
    const error = validateInput(query);
    if (error) {
      setValidationError(error);
      return;
    }

    setValidationError('');
    setShowDropdown(false);
    onSearchCity(query.trim());
  }

  function handleSuggestionClick(place) {
    setQuery(place.label);
    setValidationError('');
    setShowDropdown(false);
    onSelectCoords(place.lat, place.lon, place.label);
  }

  function handleClear() {
    setQuery('');
    setValidationError('');
    setSuggestions([]);
    setShowDropdown(false);
  }

  return (
    <div className="search-wrapper" ref={containerRef}>
      <form className={`search-form ${validationError ? 'has-error' : ''}`} onSubmit={handleSubmit} noValidate>
        <Search size={18} className="search-leading-icon" aria-hidden="true" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (validationError) setValidationError('');
          }}
          onFocus={() => {
            if (suggestions.length > 0) setShowDropdown(true);
          }}
          placeholder="Search city (e.g., London, Tokyo, Mumbai)..."
          aria-label="Search weather by city"
          className="search-input"
          disabled={isLoading}
        />

        {isSearchingSuggestions && (
          <Loader2 size={16} className="spin search-spinner" aria-label="Searching cities" />
        )}

        {query && !isLoading && (
          <button
            type="button"
            className="icon-clear-btn"
            onClick={handleClear}
            aria-label="Clear search"
          >
            <X size={16} />
          </button>
        )}

        <button type="submit" className="search-submit-btn" disabled={isLoading}>
          {isLoading ? 'Loading...' : 'Search'}
        </button>
      </form>

      {validationError && (
        <p className="search-validation-error" role="alert">
          <AlertCircle size={14} />
          <span>{validationError}</span>
        </p>
      )}

      {showDropdown && suggestions.length > 0 && (
        <ul className="search-suggestions glass-panel" role="listbox" aria-label="City suggestions">
          {suggestions.map((place, index) => (
            <li key={`${place.lat}-${place.lon}-${index}`}>
              <button
                type="button"
                className="suggestion-item"
                onClick={() => handleSuggestionClick(place)}
              >
                <MapPin size={15} className="suggestion-pin" />
                <span>{place.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
