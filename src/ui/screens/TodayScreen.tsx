import { useState } from 'react';
import { useNavigate } from 'react-router';

import { formatDisplayDate } from '../../domain/localDate';
import { CascadeIcon, CheckIcon, StarIcon } from '../components/icons';
import { QuoteBlock, QuoteFrame } from '../components/QuoteBlock';
import { useToday } from '../useToday';

// Shown in place of the quote when the device's storage cannot be read.
const WAITING_QUOTE =
  'Great things in life are worth waiting for. Today’s quote is clearly one of them.';

export function TodayScreen() {
  const { view, error, acknowledge, toggleFavorite } = useToday();
  const navigate = useNavigate();
  // The star fades in only when it appears because of a tap, not whenever the screen opens.
  const [starFadesIn, setStarFadesIn] = useState(false);

  if (!view) {
    return (
      <main className="screen">
        {error && (
          <div role="alert" className="screen-message">
            <QuoteFrame text={WAITING_QUOTE} />
          </div>
        )}
      </main>
    );
  }

  return (
    <main className="screen">
      <header className="today-header">
        <span>{formatDisplayDate(view.date)}</span>
        <button
          type="button"
          className="icon-button"
          aria-label="Favorites"
          onClick={() => navigate('/favorites')}
        >
          <CascadeIcon />
        </button>
      </header>

      <QuoteBlock quote={view.quote} readBefore={view.previouslyReadOn}>
        {view.isReadToday ? (
          <button
            type="button"
            className={`icon-button star-button${starFadesIn ? ' fade-in' : ''}`}
            aria-label={view.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            aria-pressed={view.isFavorite}
            onClick={() => void toggleFavorite()}
          >
            <StarIcon filled={view.isFavorite} />
          </button>
        ) : (
          <span className="star-slot" aria-hidden="true" />
        )}
      </QuoteBlock>

      <footer className="read-action">
        <button
          type="button"
          className="read-button"
          disabled={view.isReadToday}
          onClick={() => {
            setStarFadesIn(true);
            void acknowledge();
          }}
        >
          <span className="ring">
            <CheckIcon />
          </span>
          <span>{view.isReadToday ? 'Read today' : 'Mark as read'}</span>
        </button>
      </footer>
    </main>
  );
}
