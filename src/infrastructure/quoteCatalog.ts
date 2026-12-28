import type { QuoteCatalog } from '../application/ports';
import quotesJson from '../data/quotes.json';
import { parseQuotes, type Quote } from '../domain/quote';

export function createQuoteCatalog(quotes: readonly Quote[]): QuoteCatalog {
  const quotesById = new Map(quotes.map((quote) => [quote.id, quote]));

  return {
    all: () => quotes,
    byId: (id) => quotesById.get(id),
  };
}

export function bundledQuotes(): Quote[] {
  return parseQuotes(quotesJson);
}
