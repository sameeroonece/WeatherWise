import { Heart, MapPin, Trash2 } from 'lucide-react';

export function FavoriteCities({
  favorites,
  activeCityKey,
  onSelectFavorite,
  onRemoveFavorite,
  isLoading,
}) {
  return (
    <section className="favorites-bar glass-panel" aria-label="Favorite cities">
      <div className="favorites-header">
        <div className="favorites-title">
          <Heart size={16} className="heart-accent" />
          <span>Saved Cities</span>
          <span className="count-badge">{favorites.length}</span>
        </div>
      </div>

      {favorites.length === 0 ? (
        <p className="favorites-empty">
          No saved cities yet. Search a city and click <strong>Save City</strong> to pin it here for quick switching.
        </p>
      ) : (
        <div className="favorites-list">
          {favorites.map((fav) => {
            const isActive = activeCityKey === fav.key;
            return (
              <div
                key={fav.key}
                className={`favorite-chip ${isActive ? 'active' : ''}`}
              >
                <button
                  type="button"
                  className="favorite-chip-btn"
                  onClick={() => onSelectFavorite(fav)}
                  disabled={isLoading}
                  title={`Load weather for ${fav.label}`}
                >
                  <MapPin size={14} />
                  <span>{fav.label}</span>
                </button>
                <button
                  type="button"
                  className="favorite-remove-btn"
                  onClick={() => onRemoveFavorite(fav.key)}
                  aria-label={`Remove ${fav.label} from favorites`}
                  title="Remove city"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
