import { parseQuotes, QuoteDataError } from '../../src/domain/quote';

const seneca = {
  id: 'seneca-001',
  text: 'We suffer more often in imagination than in reality.',
  author: 'Seneca',
  year: 65,
  tags: ['stoicism', 'fear'],
};

const proverb = {
  id: 'unknown-001',
  text: 'Fall seven times, stand up eight.',
  author: null,
  year: null,
  tags: [],
};

function problemsOf(raw: unknown, options?: { minCount?: number }): string[] {
  try {
    parseQuotes(raw, options);
  } catch (error) {
    if (error instanceof QuoteDataError) return error.problems;
    throw error;
  }
  throw new Error('Expected parseQuotes to throw');
}

describe('parseQuotes', () => {
  it('parses valid quotes and keeps a null author and year', () => {
    expect(parseQuotes([seneca, proverb])).toEqual([seneca, proverb]);
  });

  it('rejects input that is not an array', () => {
    expect(problemsOf({ quotes: [seneca] })).toEqual([expect.stringContaining('array')]);
  });

  it('rejects a duplicate id', () => {
    expect(problemsOf([seneca, { ...proverb, id: 'seneca-001' }])).toEqual([
      expect.stringMatching(/quotes\[1\] \(seneca-001\).*duplicate/),
    ]);
  });

  it('reports a duplicate id even when that entry has another problem', () => {
    const problems = problemsOf([seneca, { ...seneca, text: '' }]);

    expect(problems).toHaveLength(2);
    expect(problems).toEqual(
      expect.arrayContaining([
        expect.stringContaining('text'),
        expect.stringContaining('duplicate'),
      ]),
    );
  });

  it.each([
    ['an id in the wrong format', { id: 'Seneca-1' }, 'id'],
    ['empty text', { text: '' }, 'text'],
    ['text that is only whitespace', { text: '   ' }, 'text'],
    ['an empty author', { author: '' }, 'author'],
    ['a missing author', { author: undefined }, 'author'],
    ['a year that is not an integer', { year: 65.5 }, 'year'],
    ['a tag that is not kebab-case', { tags: ['Stoicism'] }, 'tags'],
    ['tags that are not an array', { tags: 'stoicism' }, 'tags'],
  ])('rejects %s', (_case, change, field) => {
    expect(problemsOf([{ ...seneca, ...change }])).toEqual([
      expect.stringMatching(new RegExp(`^quotes\\[0\\].*: ${field} `)),
    ]);
  });

  it('rejects an entry that is not an object', () => {
    expect(problemsOf([seneca, null])).toEqual([expect.stringContaining('quotes[1]')]);
  });

  it('rejects fewer quotes than the minimum', () => {
    expect(problemsOf([seneca], { minCount: 2 })).toEqual([
      expect.stringContaining('at least 2 quotes, found 1'),
    ]);
  });

  it('requires at least one quote by default', () => {
    expect(problemsOf([])).toEqual([expect.stringContaining('at least 1')]);
  });

  it('reports every problem at once', () => {
    expect(
      problemsOf([
        { ...seneca, text: '' },
        { ...proverb, year: 'long ago' },
      ]),
    ).toEqual([expect.stringContaining('quotes[0]'), expect.stringContaining('quotes[1]')]);
  });
});
