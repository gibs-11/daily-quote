import type { Quote, QuoteId } from '../domain/quote';
import type { Favorite } from '../domain/records';
import type { AppDeps } from './ports';

export interface FavoriteEntry {
  quote: Quote;
  favoritedAt: number;
}

/** Returns whether the quote is a favorite afterwards. Unknown quotes are ignored. */
export async function toggleFavorite(deps: AppDeps, quoteId: QuoteId): Promise<boolean> {
  if (!deps.catalog.byId(quoteId)) return false;

  if (await deps.favorites.find(quoteId)) {
    await deps.favorites.remove(quoteId);
    return false;
  }
  await deps.favorites.put({ quoteId, favoritedAt: deps.clock.now().getTime() });
  return true;
}

export function removeFavorite(deps: AppDeps, quoteId: QuoteId): Promise<void> {
  return deps.favorites.remove(quoteId);
}

/** Newest first. Favorites of quotes that no longer exist are left out, not deleted. */
export async function listFavorites(deps: AppDeps): Promise<FavoriteEntry[]> {
  const favorites = await deps.favorites.listNewestFirst();
  return favorites.flatMap((favorite) => toEntry(deps, favorite) ?? []);
}

export async function getFavorite(deps: AppDeps, quoteId: QuoteId): Promise<FavoriteEntry | null> {
  const favorite = await deps.favorites.find(quoteId);
  return (favorite && toEntry(deps, favorite)) ?? null;
}

function toEntry(deps: AppDeps, { quoteId, favoritedAt }: Favorite): FavoriteEntry | undefined {
  const quote = deps.catalog.byId(quoteId);
  return quote && { quote, favoritedAt };
}
