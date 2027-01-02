import { act, cleanup, screen } from '@testing-library/react';

import { asLocalDate } from '../../src/domain/localDate';
import { FakeClock } from '../support/fakes';
import { InMemoryDailyPickRepository } from '../support/inMemoryRepositories';
import { renderApp } from '../support/renderApp';

const QUOTE = 'We suffer more often in imagination than in reality.';
const WAITING_QUOTE =
  'Great things in life are worth waiting for. Today’s quote is clearly one of them.';

const button = (name: string) => screen.getByRole('button', { name });
const findButton = (name: string) => screen.findByRole('button', { name });

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('Today screen', () => {
  it('shows today’s quote, its attribution and the date', async () => {
    renderApp();

    expect(await screen.findByText(QUOTE)).toBeInTheDocument();
    expect(screen.getByText('Seneca, c. 65')).toBeInTheDocument();
    expect(screen.getByText('28.12.2026')).toBeInTheDocument();
    expect(button('Favorites')).toBeInTheDocument();
    expect(button('Mark as read')).toBeEnabled();
    expect(screen.queryByText(/READ BEFORE/)).not.toBeInTheDocument();
  });

  it('marks the quote as read, and it stays read', async () => {
    const { deps, user } = renderApp();

    await user.click(await findButton('Mark as read'));

    expect(await findButton('Read today')).toBeDisabled();
    cleanup();
    renderApp(deps);
    expect(await findButton('Read today')).toBeDisabled();
  });

  it('shows the star only once the quote is marked as read', async () => {
    const { user } = renderApp();
    await findButton('Mark as read');

    expect(screen.queryByRole('button', { name: 'Add to favorites' })).not.toBeInTheDocument();

    await user.click(button('Mark as read'));

    expect(await findButton('Add to favorites')).toHaveAttribute('aria-pressed', 'false');
  });

  it('adds and removes the favorite with the star', async () => {
    const { user } = renderApp();
    await user.click(await findButton('Mark as read'));

    await user.click(await findButton('Add to favorites'));
    expect(await findButton('Remove from favorites')).toHaveAttribute('aria-pressed', 'true');

    await user.click(button('Remove from favorites'));
    expect(await findButton('Add to favorites')).toHaveAttribute('aria-pressed', 'false');
  });

  it('says when an already read quote was last read', async () => {
    const { deps } = renderApp();
    cleanup();
    for (const quote of deps.catalog.all()) {
      await deps.acknowledgements.addIfAbsent({
        quoteId: quote.id,
        date: asLocalDate('2026-03-14'),
        acknowledgedAt: 0,
      });
    }

    renderApp(deps);

    expect(await screen.findByText('READ BEFORE · 14.03.2026')).toBeInTheDocument();
  });

  it('shows a waiting quote if today’s quote cannot be loaded, and recovers later', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
    const dailyPicks = new InMemoryDailyPickRepository();
    vi.spyOn(dailyPicks, 'findByDate').mockRejectedValueOnce(new Error('database unavailable'));

    renderApp({ dailyPicks });

    expect(await screen.findByRole('alert')).toHaveTextContent(WAITING_QUOTE);
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(await screen.findByText(QUOTE)).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('opens Favorites from the header', async () => {
    const { user } = renderApp();

    await user.click(await findButton('Favorites'));

    expect(window.location.hash).toBe('#/favorites');
  });

  it('shows the new day when the app becomes visible again', async () => {
    const clock = new FakeClock(new Date(2026, 11, 28, 9, 0));
    renderApp({ clock });
    await screen.findByText('28.12.2026');

    clock.set(new Date(2026, 11, 29, 9, 0));
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });

    expect(await screen.findByText('29.12.2026')).toBeInTheDocument();
  });

  it('shows each new day at local midnight while open', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const clock = new FakeClock(new Date(2026, 11, 28, 23, 0));
    const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
    renderApp({ clock });
    await wait(0);
    expect(screen.getByText('28.12.2026')).toBeInTheDocument();

    clock.set(new Date(2026, 11, 29, 0, 0, 1));
    await wait(3_600_000 + 1_000);
    expect(screen.getByText('29.12.2026')).toBeInTheDocument();

    clock.set(new Date(2026, 11, 30, 0, 0, 1));
    await wait(86_400_000);
    expect(screen.getByText('30.12.2026')).toBeInTheDocument();
  });

  it('does not mark an unseen quote as read when tapped just after midnight', async () => {
    const clock = new FakeClock(new Date(2026, 11, 28, 23, 59));
    const { deps, user } = renderApp({ clock });
    const markAsRead = await findButton('Mark as read');

    clock.set(new Date(2026, 11, 29, 0, 0, 1));
    await user.click(markAsRead);

    expect(await screen.findByText('29.12.2026')).toBeInTheDocument();
    expect(button('Mark as read')).toBeEnabled();
    expect(await deps.acknowledgements.acknowledgedQuoteIds()).toEqual(new Set());
  });
});
