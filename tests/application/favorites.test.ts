import { getFavorite, listFavorites, removeFavorite } from '../../src/application/favorites';
import type { AppDeps } from '../../src/application/ports';
import { acknowledgeToday, toggleTodayFavorite } from '../../src/application/today';
import { asLocalDate } from '../../src/domain/localDate';
import { FakeClock, makeDeps } from '../support/fakes';

const TODAY = asLocalDate('2026-12-28');

const listedIds = async (deps: AppDeps) =>
  (await listFavorites(deps)).map((entry) => entry.quote.id);

function setUp() {
  const clock = new FakeClock(new Date(2026, 11, 28, 9, 0));
  const deps = makeDeps({ clock });

  async function favoriteAt(minute: number, quoteId: string) {
    await deps.favorites.put({ quoteId, favoritedAt: new Date(2026, 11, 28, 9, minute).getTime() });
  }

  return { clock, deps, favoriteAt };
}

describe('toggleTodayFavorite', () => {
  it('adds today’s quote once it is read, then removes it', async () => {
    const { deps } = setUp();
    await acknowledgeToday(deps, TODAY);

    expect((await toggleTodayFavorite(deps, TODAY)).isFavorite).toBe(true);
    expect(await listedIds(deps)).toEqual(['seneca-001']);

    expect((await toggleTodayFavorite(deps, TODAY)).isFavorite).toBe(false);
    expect(await listedIds(deps)).toEqual([]);
  });

  it('stores nothing before today’s quote is marked as read', async () => {
    const { deps } = setUp();

    expect((await toggleTodayFavorite(deps, TODAY)).isFavorite).toBe(false);
    expect(await listedIds(deps)).toEqual([]);
  });

  it('does not count a read on an earlier day', async () => {
    const { deps } = setUp();
    for (const quote of deps.catalog.all()) {
      await deps.acknowledgements.addIfAbsent({
        quoteId: quote.id,
        date: asLocalDate('2026-03-14'),
        acknowledgedAt: 0,
      });
    }

    const view = await toggleTodayFavorite(deps, TODAY);

    expect(view.previouslyReadOn).toBe(asLocalDate('2026-03-14'));
    expect(view.isFavorite).toBe(false);
    expect(await listedIds(deps)).toEqual([]);
  });

  it('stores nothing once the day shown is over', async () => {
    const { clock, deps } = setUp();
    clock.set(new Date(2026, 11, 28, 23, 59));
    await acknowledgeToday(deps, TODAY);

    clock.set(new Date(2026, 11, 29, 0, 0, 1));
    const view = await toggleTodayFavorite(deps, TODAY);

    expect(view.date).toBe(asLocalDate('2026-12-29'));
    expect(await listedIds(deps)).toEqual([]);
  });

  it('moves the quote to the top when it is favorited again', async () => {
    const { clock, deps, favoriteAt } = setUp();
    await acknowledgeToday(deps, TODAY);
    await toggleTodayFavorite(deps, TODAY);
    await favoriteAt(1, 'lao-tzu-001');

    clock.set(new Date(2026, 11, 28, 9, 5));
    await toggleTodayFavorite(deps, TODAY); // removes it
    await toggleTodayFavorite(deps, TODAY); // adds it again

    expect(await listedIds(deps)).toEqual(['seneca-001', 'lao-tzu-001']);
  });
});

describe('listFavorites', () => {
  it('lists the newest favorite first', async () => {
    const { deps, favoriteAt } = setUp();
    await favoriteAt(1, 'seneca-001');
    await favoriteAt(2, 'lao-tzu-001');

    expect(await listedIds(deps)).toEqual(['lao-tzu-001', 'seneca-001']);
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
    const { deps } = setUp();
    await acknowledgeToday(deps, TODAY);
    await toggleTodayFavorite(deps, TODAY);

    await removeFavorite(deps, 'seneca-001');

    expect(await listedIds(deps)).toEqual([]);
    expect((await deps.dailyPicks.findByDate(TODAY))?.quoteId).toBe('seneca-001');
    expect(await deps.acknowledgements.findByQuote('seneca-001')).toHaveLength(1);
  });
});
