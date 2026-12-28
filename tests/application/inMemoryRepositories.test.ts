import {
  InMemoryAcknowledgementRepository,
  InMemoryDailyPickRepository,
  InMemoryFavoriteRepository,
} from '../support/inMemoryRepositories';
import { describeRepositoryContract } from '../support/repositoryContract';

describeRepositoryContract('In-memory', async () => ({
  dailyPicks: new InMemoryDailyPickRepository(),
  acknowledgements: new InMemoryAcknowledgementRepository(),
  favorites: new InMemoryFavoriteRepository(),
}));
