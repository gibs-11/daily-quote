import { asLocalDate } from '../../src/domain/localDate';
import { createDb, type DailyQuoteDb } from '../../src/infrastructure/db';
import {
  DexieAcknowledgementRepository,
  DexieDailyPickRepository,
  DexieFavoriteRepository,
} from '../../src/infrastructure/dexieRepositories';
import { describeRepositoryContract } from '../support/repositoryContract';

function repositoriesFor(db: DailyQuoteDb) {
  return {
    dailyPicks: new DexieDailyPickRepository(db),
    acknowledgements: new DexieAcknowledgementRepository(db),
    favorites: new DexieFavoriteRepository(db),
  };
}

// A random name gives every test its own empty database.
describeRepositoryContract('Dexie', async () => repositoriesFor(createDb(crypto.randomUUID())));

describe('DailyQuoteDb', () => {
  it('is called daily-quote', () => {
    expect(createDb().name).toBe('daily-quote');
  });

  it('keeps data when it is closed and opened again', async () => {
    const name = crypto.randomUUID();
    const date = asLocalDate('2026-12-28');
    const pick = { date, quoteId: 'a-001', pickedAt: 1 };
    const acknowledgement = { quoteId: 'a-001', date, acknowledgedAt: 2 };
    const favorite = { quoteId: 'a-001', favoritedAt: 3 };

    const first = createDb(name);
    const written = repositoriesFor(first);
    await written.dailyPicks.saveIfAbsent(pick);
    await written.acknowledgements.addIfAbsent(acknowledgement);
    await written.favorites.put(favorite);
    first.close();

    const read = repositoriesFor(createDb(name));

    expect(await read.dailyPicks.findByDate(date)).toEqual(pick);
    expect(await read.acknowledgements.findByQuote('a-001')).toEqual([acknowledgement]);
    expect(await read.favorites.find('a-001')).toEqual(favorite);
  });
});
