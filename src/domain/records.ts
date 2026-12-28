import type { LocalDate } from './localDate';
import type { QuoteId } from './quote';

// Timestamps are epoch milliseconds.

export interface DailyPick {
  readonly date: LocalDate;
  readonly quoteId: QuoteId;
  readonly pickedAt: number;
}

export interface Acknowledgement {
  readonly quoteId: QuoteId;
  readonly date: LocalDate;
  readonly acknowledgedAt: number;
}

export interface Favorite {
  readonly quoteId: QuoteId;
  readonly favoritedAt: number;
}
