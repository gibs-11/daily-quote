import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';

import type { FavoriteEntry } from '../../application/favorites';
import { formatDisplayDate, toLocalDate } from '../../domain/localDate';
import { BackIcon } from '../components/icons';
import { QuoteBlock } from '../components/QuoteBlock';
import { useServices } from '../services';

export function FavoriteDetailScreen() {
  const { quoteId = '' } = useParams();
  const services = useServices();
  // `undefined` while loading, `null` when there is no such favorite.
  const [entry, setEntry] = useState<FavoriteEntry | null | undefined>(undefined);

  useEffect(() => {
    services.getFavorite(quoteId).then(setEntry, console.error);
  }, [services, quoteId]);

  if (entry === null) return <Navigate to="/favorites" replace />;

  return (
    <main className="screen screen-detail">
      <header className="nav">
        <Link to="/favorites" className="back">
          <BackIcon />
          Favorites
        </Link>
      </header>

      {entry && (
        <QuoteBlock quote={entry.quote}>
          <p className="saved">
            SAVED {formatDisplayDate(toLocalDate(new Date(entry.favoritedAt)))}
          </p>
        </QuoteBlock>
      )}
    </main>
  );
}
