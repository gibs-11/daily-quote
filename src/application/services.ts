import { msUntilNextLocalMidnight, type LocalDate } from '../domain/localDate';
import type { QuoteId } from '../domain/quote';
import { getFavorite, listFavorites, removeFavorite, type FavoriteEntry } from './favorites';
import type { AppDeps } from './ports';
import { acknowledgeToday, getTodayQuote, toggleTodayFavorite, type TodayView } from './today';

/** Everything the UI can ask for, with the dependencies already filled in. */
export interface AppServices {
  getTodayQuote(): Promise<TodayView>;
  acknowledgeToday(shownDate: LocalDate): Promise<TodayView>;
  toggleTodayFavorite(shownDate: LocalDate): Promise<TodayView>;
  removeFavorite(id: QuoteId): Promise<void>;
  listFavorites(): Promise<FavoriteEntry[]>;
  getFavorite(id: QuoteId): Promise<FavoriteEntry | null>;
  msUntilNextDay(): number;
}

export function createAppServices(deps: AppDeps): AppServices {
  return {
    getTodayQuote: () => getTodayQuote(deps),
    acknowledgeToday: (shownDate) => acknowledgeToday(deps, shownDate),
    toggleTodayFavorite: (shownDate) => toggleTodayFavorite(deps, shownDate),
    removeFavorite: (id) => removeFavorite(deps, id),
    listFavorites: () => listFavorites(deps),
    getFavorite: (id) => getFavorite(deps, id),
    msUntilNextDay: () => msUntilNextLocalMidnight(deps.clock.now()),
  };
}
