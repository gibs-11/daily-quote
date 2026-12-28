import { bundledQuotes, createQuoteCatalog } from '../../src/infrastructure/quoteCatalog';
import { FIXTURE_QUOTES } from '../support/fakes';

describe('createQuoteCatalog', () => {
  it('finds a quote by id, and nothing for an unknown id', () => {
    const catalog = createQuoteCatalog(FIXTURE_QUOTES);

    expect(catalog.byId('lao-tzu-001')).toEqual(FIXTURE_QUOTES[2]);
    expect(catalog.byId('missing-001')).toBeUndefined();
  });

  it('keeps the input order', () => {
    expect(createQuoteCatalog(FIXTURE_QUOTES).all()).toEqual(FIXTURE_QUOTES);
  });
});

describe('bundledQuotes', () => {
  it('loads the quote file', () => {
    expect(bundledQuotes().map((quote) => quote.id)).toContain('seneca-001');
  });
});
