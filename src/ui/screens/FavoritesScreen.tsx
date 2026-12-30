import { useEffect, useState } from 'react';
import { Link } from 'react-router';

import type { FavoriteEntry } from '../../application/favorites';
import { formatCardAttribution } from '../../domain/formatting';
import type { QuoteId } from '../../domain/quote';
import { BackIcon, CascadeIcon } from '../components/icons';
import { SwipeToRemove } from '../components/SwipeToRemove';
import { useServices } from '../services';

export function FavoritesScreen() {
  const services = useServices();
  // `null` while loading, so the empty state does not flash before the list arrives.
  const [favorites, setFavorites] = useState<FavoriteEntry[] | null>(null);

  useEffect(() => {
    services.listFavorites().then(setFavorites, console.error);
  }, [services]);

  function remove(id: QuoteId) {
    services
      .removeFavorite(id)
      .then(() => services.listFavorites())
      .then(setFavorites, console.error);
  }

  return (
    <main className="screen">
      <header className="nav">
        <Link to="/" className="back">
          <BackIcon />
          Today
        </Link>
        <h1>Favorites</h1>
        <span className="count">{favorites?.length}</span>
      </header>

      {favorites?.length === 0 && (
        <div className="empty">
          <CascadeIcon />
          <h2>Nothing here yet</h2>
          <p>Quotes you star will rest here.</p>
        </div>
      )}

      {favorites && favorites.length > 0 && (
        <div className="favorites">
          <ul>
            {favorites.map(({ quote }) => (
              <li key={quote.id}>
                <SwipeToRemove onRemove={() => remove(quote.id)}>
                  <Link to={`/favorites/${quote.id}`} className="card" draggable={false}>
                    <p>{quote.text}</p>
                    <small>{formatCardAttribution(quote)}</small>
                  </Link>
                </SwipeToRemove>
              </li>
            ))}
          </ul>
          <p className="hint">Swipe left to remove.</p>
        </div>
      )}
    </main>
  );
}
