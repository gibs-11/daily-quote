import type { AppDeps } from '../../src/application/ports';
import { acknowledgeToday, getTodayQuote } from '../../src/application/today';
import { asLocalDate } from '../../src/domain/localDate';
import { FakeClock, makeDeps, SequenceRandom } from '../support/fakes';

const TODAY = asLocalDate('2026-12-28');
const YESTERDAY = asLocalDate('2026-12-27');

function storedPick(deps: AppDeps, date = TODAY) {
  return deps.dailyPicks.findByDate(date);
}

function givenPick(deps: AppDeps, date: string, quoteId: string) {
  return deps.dailyPicks.saveIfAbsent({ date: asLocalDate(date), quoteId, pickedAt: 0 });
}

function givenRead(deps: AppDeps, quoteId: string, date: string) {
  return deps.acknowledgements.addIfAbsent({
    quoteId,
    date: asLocalDate(date),
    acknowledgedAt: 0,
  });
}

describe('getTodayQuote', () => {
  it('stores today’s pick on first view', async () => {
    const deps = makeDeps();

    const view = await getTodayQuote(deps);

    expect(view).toMatchObject({
      date: TODAY,
      isReadToday: false,
      isFavorite: false,
      previouslyReadOn: null,
    });
    expect(view.quote.id).toBe('seneca-001');
    expect(await storedPick(deps)).toMatchObject({ date: TODAY, quoteId: 'seneca-001' });
  });

  it('keeps the same quote all day', async () => {
    const deps = makeDeps({ random: new SequenceRandom([0, 0.99]) });

    const first = await getTodayQuote(deps);
    const second = await getTodayQuote(deps);

    expect(second.quote.id).toBe(first.quote.id);
  });

  it('gives two concurrent first views the same quote', async () => {
    const deps = makeDeps({ random: new SequenceRandom([0, 0.99]) });

    const [first, second] = await Promise.all([getTodayQuote(deps), getTodayQuote(deps)]);

    expect(second.quote.id).toBe(first.quote.id);
    expect((await storedPick(deps))?.quoteId).toBe(first.quote.id);
  });

  it('does not pick a quote that was already read', async () => {
    const deps = makeDeps();
    await givenPick(deps, '2026-12-20', 'lao-tzu-001');
    await givenRead(deps, 'seneca-001', '2026-12-20');

    const view = await getTodayQuote(deps);

    expect(view.quote.id).toBe('marcus-aurelius-001');
  });

  it('skips yesterday’s quote once all are read, and says when it was last read', async () => {
    const deps = makeDeps();
    await givenPick(deps, YESTERDAY, 'seneca-001');
    await givenRead(deps, 'seneca-001', YESTERDAY);
    await givenRead(deps, 'marcus-aurelius-001', '2026-03-14');
    await givenRead(deps, 'marcus-aurelius-001', '2026-11-02');
    await givenRead(deps, 'lao-tzu-001', '2026-05-01');

    const view = await getTodayQuote(deps);

    expect(view.quote.id).toBe('marcus-aurelius-001');
    expect(view.previouslyReadOn).toBe('2026-11-02');
  });

  it('replaces a stored pick whose quote no longer exists', async () => {
    const deps = makeDeps();
    await givenPick(deps, TODAY, 'removed-001');

    const view = await getTodayQuote(deps);

    expect(view.quote.id).toBe('seneca-001');
    expect((await storedPick(deps))?.quoteId).toBe('seneca-001');
  });

  it('gives two concurrent views the same quote when replacing a stale pick', async () => {
    const deps = makeDeps({ random: new SequenceRandom([0, 0.99]) });
    await givenPick(deps, TODAY, 'removed-001');

    const [first, second] = await Promise.all([getTodayQuote(deps), getTodayQuote(deps)]);

    expect(second.quote.id).toBe(first.quote.id);
    expect((await storedPick(deps))?.quoteId).toBe(first.quote.id);
  });

  it('uses the local date just after midnight', async () => {
    const deps = makeDeps({ clock: new FakeClock(new Date(2026, 11, 29, 0, 5)) });

    const view = await getTodayQuote(deps);

    expect(view.date).toBe('2026-12-29');
  });

  it('makes a new pick on the next day', async () => {
    const clock = new FakeClock(new Date(2026, 11, 28, 9, 0));
    const deps = makeDeps({ clock, random: new SequenceRandom([0, 0.99]) });

    const monday = await getTodayQuote(deps);
    clock.set(new Date(2026, 11, 29, 9, 0));
    const tuesday = await getTodayQuote(deps);

    expect([monday.date, monday.quote.id]).toEqual(['2026-12-28', 'seneca-001']);
    expect([tuesday.date, tuesday.quote.id]).toEqual(['2026-12-29', 'lao-tzu-001']);
  });

  it('shows whether the quote is a favorite', async () => {
    const deps = makeDeps();
    await deps.favorites.put({ quoteId: 'seneca-001', favoritedAt: 0 });

    const view = await getTodayQuote(deps);

    expect(view.isFavorite).toBe(true);
  });
});

describe('acknowledgeToday', () => {
  it('marks today’s quote as read, and it stays read', async () => {
    const deps = makeDeps();

    const view = await acknowledgeToday(deps, TODAY);

    expect(view.isReadToday).toBe(true);
    expect((await getTodayQuote(deps)).isReadToday).toBe(true);
  });

  it('stores one acknowledgement when tapped twice at once', async () => {
    const deps = makeDeps();

    await Promise.all([acknowledgeToday(deps, TODAY), acknowledgeToday(deps, TODAY)]);

    expect(await deps.acknowledgements.findByQuote('seneca-001')).toHaveLength(1);
  });

  it('stores nothing when the day changed since the quote was shown', async () => {
    const clock = new FakeClock(new Date(2026, 11, 28, 23, 59));
    const deps = makeDeps({ clock });
    const shown = await getTodayQuote(deps);
    clock.set(new Date(2026, 11, 29, 0, 0, 1));

    const view = await acknowledgeToday(deps, shown.date);

    expect(view).toMatchObject({ date: '2026-12-29', isReadToday: false });
    expect(await deps.acknowledgements.acknowledgedQuoteIds()).toEqual(new Set());
  });
});
