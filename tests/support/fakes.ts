import type { AppDeps, Clock, RandomSource } from '../../src/application/ports';
import type { Quote } from '../../src/domain/quote';
import {
  createInMemoryCatalog,
  InMemoryAcknowledgementRepository,
  InMemoryDailyPickRepository,
  InMemoryFavoriteRepository,
} from './inMemoryRepositories';

export const FIXTURE_QUOTES: Quote[] = [
  {
    id: 'seneca-001',
    text: 'We suffer more often in imagination than in reality.',
    author: 'Seneca',
    year: 65,
    tags: ['stoicism', 'fear'],
  },
  {
    id: 'marcus-aurelius-001',
    text: 'Waste no more time arguing about what a good man should be. Be one.',
    author: 'Marcus Aurelius',
    year: 180,
    tags: ['stoicism', 'virtue'],
  },
  {
    id: 'lao-tzu-001',
    text: 'A journey of a thousand miles begins with a single step.',
    author: 'Lao Tzu',
    year: -400,
    tags: ['taoism', 'beginnings'],
  },
];

export class FakeClock implements Clock {
  private current: Date;

  constructor(start: Date) {
    this.current = start;
  }

  set(date: Date) {
    this.current = date;
  }

  now() {
    return new Date(this.current);
  }
}

/** Returns the given values in order, then keeps repeating the last one. */
export class SequenceRandom implements RandomSource {
  private readonly values: number[];
  private position = 0;

  constructor(values: number[]) {
    this.values = values;
  }

  next() {
    const value = this.values[Math.min(this.position, this.values.length - 1)];
    this.position += 1;
    return value ?? 0;
  }
}

export function makeDeps(overrides: Partial<AppDeps> = {}): AppDeps {
  return {
    catalog: createInMemoryCatalog(FIXTURE_QUOTES),
    dailyPicks: new InMemoryDailyPickRepository(),
    acknowledgements: new InMemoryAcknowledgementRepository(),
    favorites: new InMemoryFavoriteRepository(),
    clock: new FakeClock(new Date(2026, 11, 28, 9, 0)),
    random: new SequenceRandom([0]),
    ...overrides,
  };
}
