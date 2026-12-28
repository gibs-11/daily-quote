import type {
  AcknowledgementRepository,
  DailyPickRepository,
  FavoriteRepository,
} from '../application/ports';
import type { LocalDate } from '../domain/localDate';
import type { QuoteId } from '../domain/quote';
import type { Acknowledgement, DailyPick, Favorite } from '../domain/records';
import type { DailyQuoteDb } from './db';

export class DexieDailyPickRepository implements DailyPickRepository {
  constructor(private readonly db: DailyQuoteDb) {}

  findByDate(date: LocalDate) {
    return this.db.dailyPicks.get(date);
  }

  // Read-write transactions on one table run one after another, so no call can cut in
  // between the read and the write. Await only database calls inside them: a transaction
  // commits by itself as soon as it has nothing left to do.
  saveIfAbsent(pick: DailyPick) {
    return this.db.transaction('rw', this.db.dailyPicks, async () => {
      const stored = await this.db.dailyPicks.get(pick.date);
      if (stored) return stored;
      await this.db.dailyPicks.add(pick);
      return pick;
    });
  }

  replaceStale(pick: DailyPick, staleQuoteId: QuoteId) {
    return this.db.transaction('rw', this.db.dailyPicks, async () => {
      const stored = await this.db.dailyPicks.get(pick.date);
      if (stored && stored.quoteId !== staleQuoteId) return stored;
      await this.db.dailyPicks.put(pick);
      return pick;
    });
  }
}

export class DexieAcknowledgementRepository implements AcknowledgementRepository {
  constructor(private readonly db: DailyQuoteDb) {}

  addIfAbsent(acknowledgement: Acknowledgement) {
    const { quoteId, date } = acknowledgement;

    return this.db.transaction('rw', this.db.acknowledgements, async () => {
      const stored = await this.db.acknowledgements
        .where('[quoteId+date]')
        .equals([quoteId, date])
        .first();
      // Dexie writes the new key into the object it is given, so pass a copy.
      if (!stored) await this.db.acknowledgements.add({ ...acknowledgement });
    });
  }

  async findByQuote(quoteId: QuoteId) {
    const rows = await this.db.acknowledgements.where('quoteId').equals(quoteId).toArray();
    return rows.map(({ quoteId, date, acknowledgedAt }) => ({ quoteId, date, acknowledgedAt }));
  }

  async acknowledgedQuoteIds() {
    const ids = await this.db.acknowledgements.orderBy('quoteId').uniqueKeys();
    return new Set(ids as QuoteId[]);
  }
}

export class DexieFavoriteRepository implements FavoriteRepository {
  constructor(private readonly db: DailyQuoteDb) {}

  find(quoteId: QuoteId) {
    return this.db.favorites.get(quoteId);
  }

  async put(favorite: Favorite) {
    await this.db.favorites.put(favorite);
  }

  remove(quoteId: QuoteId) {
    return this.db.favorites.delete(quoteId);
  }

  listNewestFirst() {
    return this.db.favorites.orderBy('favoritedAt').reverse().toArray();
  }
}
