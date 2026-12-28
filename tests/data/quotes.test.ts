import quotesJson from '../../src/data/quotes.json';
import { parseQuotes } from '../../src/domain/quote';

describe('src/data/quotes.json', () => {
  it('contains only valid quotes', () => {
    expect(() => parseQuotes(quotesJson)).not.toThrow();
  });

  it('contains the seed quote seneca-001', () => {
    expect(parseQuotes(quotesJson)).toContainEqual({
      id: 'seneca-001',
      text: 'We suffer more often in imagination than in reality.',
      author: 'Seneca',
      year: 65,
      tags: ['stoicism', 'fear'],
    });
  });

  it('has no two quotes with the same text, ignoring case', () => {
    const texts = parseQuotes(quotesJson).map((quote) => quote.text.toLowerCase());

    expect(new Set(texts).size).toBe(texts.length);
  });
});
