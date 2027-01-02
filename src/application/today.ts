import { previousDay, toLocalDate, type LocalDate } from '../domain/localDate';
import type { Quote } from '../domain/quote';
import type { DailyPick } from '../domain/records';
import { latestAcknowledgementBefore, selectQuote } from '../domain/selection';
import type { AppDeps } from './ports';

export interface TodayView {
  date: LocalDate;
  quote: Quote;
  isReadToday: boolean;
  isFavorite: boolean;
  previouslyReadOn: LocalDate | null;
}

export async function getTodayQuote(deps: AppDeps): Promise<TodayView> {
  const today = toLocalDate(deps.clock.now());
  const quote = await quoteFor(deps, today);
  const [acknowledgements, favorite] = await Promise.all([
    deps.acknowledgements.findByQuote(quote.id),
    deps.favorites.find(quote.id),
  ]);

  return {
    date: today,
    quote,
    isReadToday: acknowledgements.some((ack) => ack.date === today),
    isFavorite: favorite !== undefined,
    previouslyReadOn: latestAcknowledgementBefore(acknowledgements, today),
  };
}

/** `shownDate` is the date on screen. Nothing is stored if that day is over. */
export async function acknowledgeToday(deps: AppDeps, shownDate: LocalDate): Promise<TodayView> {
  const view = await getTodayQuote(deps);
  if (view.date !== shownDate) return view;

  await deps.acknowledgements.addIfAbsent({
    quoteId: view.quote.id,
    date: view.date,
    acknowledgedAt: deps.clock.now().getTime(),
  });
  return getTodayQuote(deps);
}

/**
 * Adds or removes today's quote as a favorite, once it is marked as read today. `shownDate` is the
 * date on screen. Nothing is stored if that day is over.
 */
export async function toggleTodayFavorite(deps: AppDeps, shownDate: LocalDate): Promise<TodayView> {
  const view = await getTodayQuote(deps);
  if (view.date !== shownDate || !view.isReadToday) return view;

  if (view.isFavorite) {
    await deps.favorites.remove(view.quote.id);
  } else {
    await deps.favorites.put({ quoteId: view.quote.id, favoritedAt: deps.clock.now().getTime() });
  }
  return getTodayQuote(deps);
}

/** Returns the quote already picked for the day, or picks one and stores it. */
async function quoteFor(deps: AppDeps, date: LocalDate): Promise<Quote> {
  const stored = await deps.dailyPicks.findByDate(date);
  const storedQuote = stored && deps.catalog.byId(stored.quoteId);
  if (storedQuote) return storedQuote;

  const pick = await newPick(deps, date);
  // Another call may have stored a pick in the meantime, so use whatever the repository returns.
  const saved = stored
    ? await deps.dailyPicks.replaceStale(pick, stored.quoteId)
    : await deps.dailyPicks.saveIfAbsent(pick);
  return requireQuote(deps, saved);
}

async function newPick(deps: AppDeps, date: LocalDate): Promise<DailyPick> {
  const [acknowledgedIds, yesterday] = await Promise.all([
    deps.acknowledgements.acknowledgedQuoteIds(),
    deps.dailyPicks.findByDate(previousDay(date)),
  ]);
  const quote = selectQuote({
    quotes: deps.catalog.all(),
    acknowledgedIds,
    yesterdayQuoteId: yesterday?.quoteId ?? null,
    random: () => deps.random.next(),
  });

  return { date, quoteId: quote.id, pickedAt: deps.clock.now().getTime() };
}

function requireQuote(deps: AppDeps, pick: DailyPick): Quote {
  const quote = deps.catalog.byId(pick.quoteId);
  if (!quote) {
    throw new Error(`Stored pick refers to an unknown quote: ${pick.quoteId}`);
  }
  return quote;
}
