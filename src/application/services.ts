import { msUntilNextLocalMidnight, type LocalDate } from '../domain/localDate';
import type { QuoteId } from '../domain/quote';
import {
  getFavorite,
  listFavorites,
  removeFavorite,
  toggleFavorite,
  type FavoriteEntry,
} from './favorites';
import type { AppDeps } from './ports';
import { acknowledgeToday, getTodayQuote, type TodayView } from './today';

/** Everything the UI can ask for, with the dependencies already filled in. */
export interface AppServices {
  getTodayQuote(): Promise<TodayView>;
  acknowledgeToday(shownDate: LocalDate): Promise<TodayView>;
  toggleFavorite(id: QuoteId): Promise<boolean>;
  removeFavorite(id: QuoteId): Promise<void>;
  listFavorites(): Promise<FavoriteEntry[]>;
  getFavorite(id: QuoteId): Promise<FavoriteEntry | null>;
  msUntilNextDay(): number;
}

export function createAppServices(deps: AppDeps): AppServices {
  return {
    getTodayQuote: () => getTodayQuote(deps),
    acknowledgeToday: (shownDate) => acknowledgeToday(deps, shownDate),
    toggleFavorite: (id) => toggleFavorite(deps, id),
    removeFavorite: (id) => removeFavorite(deps, id),
    listFavorites: () => listFavorites(deps),
    getFavorite: (id) => getFavorite(deps, id),
    msUntilNextDay: () => msUntilNextLocalMidnight(deps.clock.now()),
  };
}
