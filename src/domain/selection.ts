import type { LocalDate } from './localDate';
import type { Quote, QuoteId } from './quote';
import type { Acknowledgement } from './records';

interface SelectionInput {
  quotes: readonly Quote[];
  acknowledgedIds: ReadonlySet<QuoteId>;
  yesterdayQuoteId: QuoteId | null;
  /** Returns a number from 0 up to 1. */
  random: () => number;
}

export function selectQuote({
  quotes,
  acknowledgedIds,
  yesterdayQuoteId,
  random,
}: SelectionInput): Quote {
  const unread = quotes.filter((quote) => !acknowledgedIds.has(quote.id));
  const pool = unread.length > 0 ? unread : repeatPool(quotes, yesterdayQuoteId);

  const index = Math.min(Math.floor(random() * pool.length), pool.length - 1);
  const picked = pool[index];
  if (!picked) {
    throw new Error('Cannot select a quote from an empty catalog');
  }
  return picked;
}

export function latestAcknowledgementBefore(
  acknowledgements: readonly Acknowledgement[],
  today: LocalDate,
): LocalDate | null {
  const earlierDates = acknowledgements.map((ack) => ack.date).filter((date) => date < today);
  // YYYY-MM-DD strings sort in calendar order.
  return earlierDates.sort().at(-1) ?? null;
}

/** Used once every quote has been read: anything but yesterday's quote, if there is a choice. */
function repeatPool(quotes: readonly Quote[], yesterdayQuoteId: QuoteId | null): readonly Quote[] {
  const others = quotes.filter((quote) => quote.id !== yesterdayQuoteId);
  return others.length > 0 ? others : quotes;
}
