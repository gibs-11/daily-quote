import {
  getFavorite,
  listFavorites,
  removeFavorite,
  toggleFavorite,
} from '../../src/application/favorites';
import type { AppDeps } from '../../src/application/ports';
import { acknowledgeToday } from '../../src/application/today';
import { asLocalDate } from '../../src/domain/localDate';
import { FakeClock, makeDeps } from '../support/fakes';

const listedIds = async (deps: AppDeps) =>
  (await listFavorites(deps)).map((entry) => entry.quote.id);

function setUp() {
  const clock = new FakeClock(new Date(2026, 11, 28, 9, 0));
  const deps = makeDeps({ clock });

  async function favoriteAt(minute: number, quoteId: string) {
    clock.set(new Date(2026, 11, 28, 9, minute));
    await toggleFavorite(deps, quoteId);
  }

  return { deps, favoriteAt };
}

describe('toggleFavorite', () => {
  it('adds the favorite, then removes it', async () => {
    const { deps } = setUp();

    expect(await toggleFavorite(deps, 'seneca-001')).toBe(true);
    expect(await toggleFavorite(deps, 'seneca-001')).toBe(false);
    expect(await listedIds(deps)).toEqual([]);
  });

  it('writes nothing for an unknown quote', async () => {
    const { deps } = setUp();

    expect(await toggleFavorite(deps, 'missing-001')).toBe(false);
    expect(await deps.favorites.find('missing-001')).toBeUndefined();
  });
});

describe('listFavorites', () => {
  it('lists the newest favorite first', async () => {
    const { deps, favoriteAt } = setUp();
    await favoriteAt(1, 'seneca-001');
    await favoriteAt(2, 'lao-tzu-001');

    expect(await listedIds(deps)).toEqual(['lao-tzu-001', 'seneca-001']);
  });

  it('moves a quote to the top when it is favorited again', async () => {
    const { deps, favoriteAt } = setUp();
    await favoriteAt(1, 'seneca-001');
    await favoriteAt(2, 'lao-tzu-001');
    await favoriteAt(3, 'seneca-001'); // removes it
    await favoriteAt(4, 'seneca-001'); // adds it again

    expect(await listedIds(deps)).toEqual(['seneca-001', 'lao-tzu-001']);
  });

  it('hides a favorite whose quote no longer exists, but keeps the record', async () => {
    const { deps } = setUp();
    await deps.favorites.put({ quoteId: 'removed-001', favoritedAt: 0 });

    expect(await listFavorites(deps)).toEqual([]);
    expect(await getFavorite(deps, 'removed-001')).toBeNull();
    expect(await deps.favorites.find('removed-001')).toBeDefined();
  });
});

describe('getFavorite', () => {
  it('returns the quote and when it was saved', async () => {
    const { deps, favoriteAt } = setUp();
    await favoriteAt(1, 'seneca-001');

    expect(await getFavorite(deps, 'seneca-001')).toEqual({
      quote: deps.catalog.byId('seneca-001'),
      favoritedAt: new Date(2026, 11, 28, 9, 1).getTime(),
    });
  });

  it('returns null for a quote that is not a favorite', async () => {
    const { deps } = setUp();

    expect(await getFavorite(deps, 'seneca-001')).toBeNull();
  });
});

describe('removeFavorite', () => {
  it('leaves picks and acknowledgements alone', async () => {
    const { deps, favoriteAt } = setUp();
    const today = asLocalDate('2026-12-28');
    await acknowledgeToday(deps, today);
    await favoriteAt(1, 'seneca-001');

    await removeFavorite(deps, 'seneca-001');

    expect(await listedIds(deps)).toEqual([]);
    expect((await deps.dailyPicks.findByDate(today))?.quoteId).toBe('seneca-001');
    expect(await deps.acknowledgements.findByQuote('seneca-001')).toHaveLength(1);
  });
});
