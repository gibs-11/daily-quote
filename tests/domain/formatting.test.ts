import {
  formatAttribution,
  formatAuthor,
  formatCardAttribution,
  formatYear,
} from '../../src/domain/formatting';

describe('formatYear', () => {
  it.each([
    [-400, 'c. 400 BC'],
    [65, 'c. 65'],
    [1499, 'c. 1499'],
    [1500, '1500'],
    [1866, '1866'],
    [null, 'Year unknown'],
  ])('shows %s as "%s"', (year, expected) => {
    expect(formatYear(year)).toBe(expected);
  });
});

describe('formatAuthor', () => {
  it('shows a missing author as Unknown', () => {
    expect(formatAuthor(null)).toBe('Unknown');
  });
});

describe('formatAttribution', () => {
  it('joins author and year', () => {
    expect(formatAttribution({ author: 'Seneca', year: 65 })).toBe('Seneca, c. 65');
  });

  it('keeps both placeholders when nothing is known', () => {
    expect(formatAttribution({ author: null, year: null })).toBe('Unknown, Year unknown');
  });
});

describe('formatCardAttribution', () => {
  it('shows author and year in uppercase', () => {
    expect(formatCardAttribution({ author: 'Lao Tzu', year: -400 })).toBe('LAO TZU · C. 400 BC');
  });
});
