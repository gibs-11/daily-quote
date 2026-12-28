import type {
  AcknowledgementRepository,
  DailyPickRepository,
  FavoriteRepository,
} from '../../src/application/ports';
import { asLocalDate } from '../../src/domain/localDate';

export interface Repositories {
  dailyPicks: DailyPickRepository;
  acknowledgements: AcknowledgementRepository;
  favorites: FavoriteRepository;
}

const TODAY = asLocalDate('2026-12-28');

const pick = (quoteId: string) => ({ date: TODAY, quoteId, pickedAt: 1 });

const ack = (quoteId: string, date: string) => ({
  quoteId,
  date: asLocalDate(date),
  acknowledgedAt: 1,
});

/** The behaviour every implementation of the repository ports must have. */
export function describeRepositoryContract(name: string, make: () => Promise<Repositories>) {
  describe(`${name} repositories`, () => {
    let repositories: Repositories;

    beforeEach(async () => {
      repositories = await make();
    });

    describe('daily picks', () => {
      it('finds nothing when empty', async () => {
        expect(await repositories.dailyPicks.findByDate(TODAY)).toBeUndefined();
      });

      it('saves a pick and finds it by date', async () => {
        await repositories.dailyPicks.saveIfAbsent(pick('a-001'));

        expect(await repositories.dailyPicks.findByDate(TODAY)).toEqual(pick('a-001'));
      });

      it('keeps the first of two concurrent saves and returns it to both', async () => {
        const { dailyPicks } = repositories;

        const results = await Promise.all([
          dailyPicks.saveIfAbsent(pick('a-001')),
          dailyPicks.saveIfAbsent(pick('b-001')),
        ]);

        expect(results).toEqual([pick('a-001'), pick('a-001')]);
        expect(await dailyPicks.findByDate(TODAY)).toEqual(pick('a-001'));
      });

      it('replaces a stale pick', async () => {
        const { dailyPicks } = repositories;
        await dailyPicks.saveIfAbsent(pick('stale-001'));

        const result = await dailyPicks.replaceStale(pick('a-001'), 'stale-001');

        expect(result).toEqual(pick('a-001'));
        expect(await dailyPicks.findByDate(TODAY)).toEqual(pick('a-001'));
      });

      it('keeps a pick that is no longer the stale one', async () => {
        const { dailyPicks } = repositories;
        await dailyPicks.saveIfAbsent(pick('a-001'));

        const result = await dailyPicks.replaceStale(pick('b-001'), 'stale-001');

        expect(result).toEqual(pick('a-001'));
        expect(await dailyPicks.findByDate(TODAY)).toEqual(pick('a-001'));
      });

      it('keeps the first of two concurrent replacements and returns it to both', async () => {
        const { dailyPicks } = repositories;
        await dailyPicks.saveIfAbsent(pick('stale-001'));

        const results = await Promise.all([
          dailyPicks.replaceStale(pick('a-001'), 'stale-001'),
          dailyPicks.replaceStale(pick('b-001'), 'stale-001'),
        ]);

        expect(results).toEqual([pick('a-001'), pick('a-001')]);
        expect(await dailyPicks.findByDate(TODAY)).toEqual(pick('a-001'));
      });
    });

    describe('acknowledgements', () => {
      it('stores one record for concurrent adds of the same quote and date', async () => {
        const { acknowledgements } = repositories;

        await Promise.all([
          acknowledgements.addIfAbsent(ack('a-001', '2026-12-28')),
          acknowledgements.addIfAbsent(ack('a-001', '2026-12-28')),
        ]);

        expect(await acknowledgements.findByQuote('a-001')).toEqual([ack('a-001', '2026-12-28')]);
      });

      it('returns every date of one quote', async () => {
        const { acknowledgements } = repositories;
        await acknowledgements.addIfAbsent(ack('a-001', '2026-03-14'));
        await acknowledgements.addIfAbsent(ack('b-001', '2026-05-01'));
        await acknowledgements.addIfAbsent(ack('a-001', '2026-12-28'));

        const dates = (await acknowledgements.findByQuote('a-001')).map((record) => record.date);

        expect(dates.sort()).toEqual(['2026-03-14', '2026-12-28']);
      });

      it('lists each acknowledged quote id once', async () => {
        const { acknowledgements } = repositories;
        await acknowledgements.addIfAbsent(ack('a-001', '2026-03-14'));
        await acknowledgements.addIfAbsent(ack('a-001', '2026-12-28'));
        await acknowledgements.addIfAbsent(ack('b-001', '2026-05-01'));

        expect(await acknowledgements.acknowledgedQuoteIds()).toEqual(new Set(['a-001', 'b-001']));
      });
    });

    describe('favorites', () => {
      it('puts, finds and removes a favorite', async () => {
        const { favorites } = repositories;
        const favorite = { quoteId: 'a-001', favoritedAt: 1 };

        await favorites.put(favorite);
        expect(await favorites.find('a-001')).toEqual(favorite);

        await favorites.remove('a-001');
        expect(await favorites.find('a-001')).toBeUndefined();
      });

      it('lists the newest favorite first', async () => {
        const { favorites } = repositories;
        await favorites.put({ quoteId: 'b-001', favoritedAt: 2 });
        await favorites.put({ quoteId: 'c-001', favoritedAt: 3 });
        await favorites.put({ quoteId: 'a-001', favoritedAt: 1 });

        const ids = (await favorites.listNewestFirst()).map((favorite) => favorite.quoteId);

        expect(ids).toEqual(['c-001', 'b-001', 'a-001']);
      });
    });
  });
}
