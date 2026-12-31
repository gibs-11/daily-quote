import quotesJson from '../../src/data/quotes.json';
import { parseQuotes } from '../../src/domain/quote';

const SEED_QUOTES = [
  {
    id: 'seneca-001',
    text: 'We suffer more often in imagination than in reality.',
    author: 'Seneca',
    year: 65,
    tags: ['stoicism', 'fear'],
  },
  {
    id: 'marcus-aurelius-001',
    text: 'Waste no more time arguing about what a good man should be. Be one.',
    author: 'Marcus Aurelius',
    year: 180,
    tags: ['stoicism', 'virtue'],
  },
  {
    id: 'epictetus-001',
    text: 'First say to yourself what you would be; and then do what you have to do.',
    author: 'Epictetus',
    year: 108,
    tags: ['stoicism', 'purpose'],
  },
  {
    id: 'lao-tzu-001',
    text: 'A journey of a thousand miles begins with a single step.',
    author: 'Lao Tzu',
    year: -400,
    tags: ['taoism', 'beginnings'],
  },
  {
    id: 'unknown-001',
    text: 'Fall seven times, stand up eight.',
    author: null,
    year: null,
    tags: ['proverb', 'resilience'],
  },
  {
    id: 'confucius-001',
    text: "Real knowledge is to know the extent of one's ignorance.",
    author: 'Confucius',
    year: -479,
    tags: ['confucianism', 'knowledge'],
  },
  {
    id: 'shakespeare-001',
    text: 'There is nothing either good or bad, but thinking makes it so.',
    author: 'William Shakespeare',
    year: 1600,
    tags: ['literature', 'perception'],
  },
  {
    id: 'thoreau-001',
    text: 'Rather than love, than money, than fame, give me truth.',
    author: 'Henry David Thoreau',
    year: 1854,
    tags: ['literature', 'truth'],
  },
  {
    id: 'dostoevsky-001',
    text: 'Pain and suffering are always inevitable for a large intelligence and a deep heart.',
    author: 'Fyodor Dostoevsky',
    year: 1866,
    tags: ['literature', 'suffering'],
  },
  {
    id: 'ecclesiastes-001',
    text: 'To every thing there is a season, and a time to every purpose under the heaven.',
    author: 'Ecclesiastes',
    year: null,
    tags: ['scripture', 'time'],
  },
];

describe('src/data/quotes.json', () => {
  it('contains only valid quotes', () => {
    expect(() => parseQuotes(quotesJson)).not.toThrow();
  });

  it('contains at least 365 quotes, one for every day of the year', () => {
    expect(() => parseQuotes(quotesJson, { minCount: 365 })).not.toThrow();
  });

  it.each(SEED_QUOTES)('keeps the seed quote $id unchanged', (seed) => {
    expect(parseQuotes(quotesJson)).toContainEqual(seed);
  });

  it('has no two quotes with the same text, ignoring case and surrounding spaces', () => {
    const texts = parseQuotes(quotesJson).map((quote) => quote.text.trim().toLowerCase());

    expect(new Set(texts).size).toBe(texts.length);
  });
});
