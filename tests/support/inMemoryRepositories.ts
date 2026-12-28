import type {
  AcknowledgementRepository,
  DailyPickRepository,
  FavoriteRepository,
  QuoteCatalog,
} from '../../src/application/ports';
import type { LocalDate } from '../../src/domain/localDate';
import type { Quote, QuoteId } from '../../src/domain/quote';
import type { Acknowledgement, DailyPick, Favorite } from '../../src/domain/records';

// "Atomic" here means: no `await` between the check and the write.

export class InMemoryDailyPickRepository implements DailyPickRepository {
  private readonly picks = new Map<LocalDate, DailyPick>();

  async findByDate(date: LocalDate) {
    return this.picks.get(date);
  }

  async saveIfAbsent(pick: DailyPick) {
    const stored = this.picks.get(pick.date);
    if (stored) return stored;
    this.picks.set(pick.date, pick);
    return pick;
  }

  async replaceStale(pick: DailyPick, staleQuoteId: QuoteId) {
    const stored = this.picks.get(pick.date);
    if (stored && stored.quoteId !== staleQuoteId) return stored;
    this.picks.set(pick.date, pick);
    return pick;
  }
}

export class InMemoryAcknowledgementRepository implements AcknowledgementRepository {
  private readonly records = new Map<string, Acknowledgement>();

  async addIfAbsent(acknowledgement: Acknowledgement) {
    const key = `${acknowledgement.quoteId}|${acknowledgement.date}`;
    if (!this.records.has(key)) this.records.set(key, acknowledgement);
  }

  async findByQuote(quoteId: QuoteId) {
    return [...this.records.values()].filter((record) => record.quoteId === quoteId);
  }

  async acknowledgedQuoteIds() {
    return new Set([...this.records.values()].map((record) => record.quoteId));
  }
}

export class InMemoryFavoriteRepository implements FavoriteRepository {
  private readonly records = new Map<QuoteId, Favorite>();

  async find(quoteId: QuoteId) {
    return this.records.get(quoteId);
  }

  async put(favorite: Favorite) {
    this.records.set(favorite.quoteId, favorite);
  }

  async remove(quoteId: QuoteId) {
    this.records.delete(quoteId);
  }

  async listNewestFirst() {
    return [...this.records.values()].sort((a, b) => b.favoritedAt - a.favoritedAt);
  }
}

export function createInMemoryCatalog(quotes: Quote[]): QuoteCatalog {
  return {
    all: () => quotes,
    byId: (id) => quotes.find((quote) => quote.id === id),
  };
}
