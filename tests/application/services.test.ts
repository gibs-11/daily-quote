import { createAppServices } from '../../src/application/services';
import { getTodayQuote } from '../../src/application/today';
import { FakeClock, makeDeps } from '../support/fakes';

describe('createAppServices', () => {
  it('gives the same today view as the use case', async () => {
    const deps = makeDeps();

    const view = await createAppServices(deps).getTodayQuote();

    expect(view).toEqual(await getTodayQuote(deps));
  });

  it('passes the shown date and quote ids to the use cases', async () => {
    const services = createAppServices(makeDeps());
    const { date, quote } = await services.getTodayQuote();

    expect((await services.acknowledgeToday(date)).isReadToday).toBe(true);
    expect((await services.toggleTodayFavorite(date)).isFavorite).toBe(true);
    expect((await services.getFavorite(quote.id))?.quote).toEqual(quote);
    expect(await services.listFavorites()).toHaveLength(1);
    await services.removeFavorite(quote.id);
    expect(await services.listFavorites()).toEqual([]);
  });

  it('knows how long is left until the next local day', () => {
    const clock = new FakeClock(new Date(2026, 11, 28, 23, 0));

    const services = createAppServices(makeDeps({ clock }));

    expect(services.msUntilNextDay()).toBe(3_600_000);
  });
});
