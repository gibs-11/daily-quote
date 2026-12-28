import type { LocalDate } from '../domain/localDate';
import type { Quote, QuoteId } from '../domain/quote';
import type { Acknowledgement, DailyPick, Favorite } from '../domain/records';

export interface QuoteCatalog {
  all(): readonly Quote[];
  byId(id: QuoteId): Quote | undefined;
}

export interface DailyPickRepository {
  findByDate(date: LocalDate): Promise<DailyPick | undefined>;
  /** Atomically saves the pick unless its date already has one. Returns the stored pick. */
  saveIfAbsent(pick: DailyPick): Promise<DailyPick>;
  /**
   * Atomically saves the pick unless the stored pick for its date no longer refers to
   * `staleQuoteId`. Returns the stored pick.
   */
  replaceStale(pick: DailyPick, staleQuoteId: QuoteId): Promise<DailyPick>;
}

export interface AcknowledgementRepository {
  /** Does nothing if this quote already has an acknowledgement on that date. */
  addIfAbsent(acknowledgement: Acknowledgement): Promise<void>;
  findByQuote(quoteId: QuoteId): Promise<Acknowledgement[]>;
  acknowledgedQuoteIds(): Promise<Set<QuoteId>>;
}

export interface FavoriteRepository {
  find(quoteId: QuoteId): Promise<Favorite | undefined>;
  put(favorite: Favorite): Promise<void>;
  remove(quoteId: QuoteId): Promise<void>;
  listNewestFirst(): Promise<Favorite[]>;
}

export interface Clock {
  now(): Date;
}

export interface RandomSource {
  /** Returns a number from 0 up to 1. */
  next(): number;
}

export interface AppDeps {
  catalog: QuoteCatalog;
  dailyPicks: DailyPickRepository;
  acknowledgements: AcknowledgementRepository;
  favorites: FavoriteRepository;
  clock: Clock;
  random: RandomSource;
}
