import { asLocalDate } from '../../src/domain/localDate';
import type { Quote, QuoteId } from '../../src/domain/quote';
import { latestAcknowledgementBefore, selectQuote } from '../../src/domain/selection';

const quote = (id: string): Quote => ({ id, text: id, author: null, year: null, tags: [] });

const a = quote('a');
const b = quote('b');
const c = quote('c');

function select({
  quotes = [a, b, c],
  read = [],
  yesterday = null,
  random,
}: {
  quotes?: Quote[];
  read?: QuoteId[];
  yesterday?: QuoteId | null;
  random: number;
}): Quote {
  return selectQuote({
    quotes,
    acknowledgedIds: new Set(read),
    yesterdayQuoteId: yesterday,
    random: () => random,
  });
}

describe('selectQuote', () => {
  it('picks only among unread quotes', () => {
    expect(select({ read: ['a'], random: 0 })).toBe(b);
    expect(select({ read: ['a'], random: 0.99 })).toBe(c);
  });

  it('indexes the pool in catalog order', () => {
    expect(select({ read: ['b'], random: 0.5 })).toBe(c);
  });

  it('can pick yesterday’s quote again while it is still unread', () => {
    expect(select({ yesterday: 'a', random: 0 })).toBe(a);
  });

  it('skips yesterday’s quote once every quote has been read', () => {
    const allRead = { read: ['a', 'b', 'c'], yesterday: 'a' };

    expect(select({ ...allRead, random: 0 })).toBe(b);
    expect(select({ ...allRead, random: 0.99 })).toBe(c);
  });

  it('uses every quote when all are read and there was no pick yesterday', () => {
    const picked = [0, 0.5, 0.99].map((random) => select({ read: ['a', 'b', 'c'], random }));

    expect(picked).toEqual([a, b, c]);
  });

  it('repeats the only quote in the catalog', () => {
    expect(select({ quotes: [a], read: ['a'], yesterday: 'a', random: 0 })).toBe(a);
  });

  it('stays inside the pool if the random value is exactly 1', () => {
    expect(select({ random: 1 })).toBe(c);
  });

  it('throws for an empty catalog', () => {
    expect(() => select({ quotes: [], random: 0 })).toThrow('empty catalog');
  });
});

describe('latestAcknowledgementBefore', () => {
  const today = asLocalDate('2027-12-28');
  const acknowledgedOn = (date: string) => ({
    quoteId: 'a',
    date: asLocalDate(date),
    acknowledgedAt: 0,
  });

  it('returns the most recent earlier date, whatever the order of the records', () => {
    const acks = ['2027-11-02', '2027-12-28', '2026-03-14'].map(acknowledgedOn);

    expect(latestAcknowledgementBefore(acks, today)).toBe('2027-11-02');
  });

  it('returns null without acknowledgements', () => {
    expect(latestAcknowledgementBefore([], today)).toBeNull();
  });

  it('ignores today’s acknowledgement', () => {
    expect(latestAcknowledgementBefore([acknowledgedOn('2027-12-28')], today)).toBeNull();
  });
});
