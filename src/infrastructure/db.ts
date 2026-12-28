import Dexie, { type Table } from 'dexie';

import type { LocalDate } from '../domain/localDate';
import type { QuoteId } from '../domain/quote';
import type { Acknowledgement, DailyPick, Favorite } from '../domain/records';

/** An acknowledgement as stored, with the key the database assigns. */
export type AcknowledgementRow = Acknowledgement & { id?: number };

export class DailyQuoteDb extends Dexie {
  // `declare` only gives the compiler the type. Dexie creates the properties from the schema.
  declare dailyPicks: Table<DailyPick, LocalDate>;
  declare acknowledgements: Table<AcknowledgementRow, number>;
  declare favorites: Table<Favorite, QuoteId>;

  constructor(name: string) {
    super(name);
    // Never edit a released version. Add the next one, so that user data is migrated.
    this.version(1).stores({
      dailyPicks: 'date',
      acknowledgements: '++id, quoteId, date, &[quoteId+date]',
      favorites: 'quoteId, favoritedAt',
    });
  }
}

export function createDb(name = 'daily-quote'): DailyQuoteDb {
  return new DailyQuoteDb(name);
}
