import { fireEvent, screen } from '@testing-library/react';

import { InMemoryFavoriteRepository } from '../support/inMemoryRepositories';
import { renderApp } from '../support/renderApp';

const SENECA = 'We suffer more often in imagination than in reality.';
const MARCUS = 'Waste no more time arguing about what a good man should be. Be one.';

// Just after local midnight, when the UTC date is still the day before.
const savedOn = (day: number) => new Date(2026, 11, day, 0, 30).getTime();

async function renderFavorites(route = '/favorites') {
  const favorites = new InMemoryFavoriteRepository();
  await favorites.put({ quoteId: 'seneca-001', favoritedAt: savedOn(12) });
  await favorites.put({ quoteId: 'marcus-aurelius-001', favoritedAt: savedOn(14) });
  return renderApp({ favorites }, route);
}

const card = (text: string) => screen.findByRole('link', { name: new RegExp(text) });
const removeButton = () => screen.queryByRole('button', { name: 'Remove' });

function drag(element: Element, from: [number, number], to: [number, number]) {
  fireEvent.pointerDown(element, { clientX: from[0], clientY: from[1] });
  fireEvent.pointerMove(element, { clientX: to[0], clientY: to[1] });
  fireEvent.pointerUp(element, { clientX: to[0], clientY: to[1] });
}

const swipeLeft = (element: Element) => drag(element, [300, 100], [180, 105]);

describe('Favorites list', () => {
  it('shows the favorites newest first, with their count and a hint', async () => {
    await renderFavorites();
    await card(MARCUS);

    const [first, second] = screen.getAllByRole('listitem');

    expect(first).toHaveTextContent(`${MARCUS}MARCUS AURELIUS · C. 180`);
    expect(second).toHaveTextContent(`${SENECA}SENECA · C. 65`);
    expect(screen.getByRole('heading', { name: 'Favorites' })).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('Swipe left to remove.')).toBeInTheDocument();
  });

  it('removes a favorite after a left swipe', async () => {
    const { deps, user } = await renderFavorites();

    swipeLeft(await card(MARCUS));
    await user.click(screen.getByRole('button', { name: 'Remove' }));

    expect(await screen.findByText('1')).toBeInTheDocument();
    expect(screen.queryByText(MARCUS)).not.toBeInTheDocument();
    expect(await deps.favorites.find('marcus-aurelius-001')).toBeUndefined();
  });

  it.each([
    ['a vertical scroll', [300, 100], [290, 200]],
    ['a mostly vertical drag that also moves far left', [300, 100], [240, 200]],
    ['a short left drag', [300, 100], [270, 100]],
  ] as const)('does not reveal Remove for %s', async (_case, from, to) => {
    await renderFavorites();

    drag(await card(MARCUS), [...from], [...to]);

    expect(removeButton()).not.toBeInTheDocument();
  });

  it('does not reveal Remove when the browser takes over the gesture to scroll', async () => {
    await renderFavorites();
    const marcus = await card(MARCUS);

    fireEvent.pointerDown(marcus, { clientX: 300, clientY: 100 });
    fireEvent.pointerCancel(marcus);
    fireEvent.pointerUp(marcus, { clientX: 180, clientY: 100 });

    expect(removeButton()).not.toBeInTheDocument();
  });

  it('does not open the details when the swipe ends in a click', async () => {
    await renderFavorites();
    const marcus = await card(MARCUS);

    swipeLeft(marcus);
    fireEvent.click(marcus);

    expect(window.location.hash).toBe('#/favorites');
    expect(removeButton()).toBeInTheDocument();
  });

  it('closes an open card when it is tapped, without opening the details', async () => {
    const { user } = await renderFavorites();
    const marcus = await card(MARCUS);
    swipeLeft(marcus);

    await user.click(marcus);

    expect(removeButton()).not.toBeInTheDocument();
    expect(window.location.hash).toBe('#/favorites');
  });

  it('closes an open card on a tap elsewhere', async () => {
    const { user } = await renderFavorites();
    swipeLeft(await card(MARCUS));

    await user.click(screen.getByText('Swipe left to remove.'));

    expect(removeButton()).not.toBeInTheDocument();
  });

  it('keeps only one card open', async () => {
    await renderFavorites();
    swipeLeft(await card(MARCUS));

    swipeLeft(await card(SENECA));

    expect(screen.getAllByRole('button', { name: 'Remove' })).toHaveLength(1);
  });

  it('closes an open card on a swipe to the right', async () => {
    await renderFavorites();
    const marcus = await card(MARCUS);
    swipeLeft(marcus);

    drag(marcus, [180, 100], [300, 100]);

    expect(removeButton()).not.toBeInTheDocument();
  });

  it('shows the empty state', async () => {
    renderApp({}, '/favorites');

    expect(await screen.findByText('Nothing here yet')).toBeInTheDocument();
    expect(screen.getByText('Quotes you star will rest here.')).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument();
    expect(screen.queryByText('Swipe left to remove.')).not.toBeInTheDocument();
  });

  it('goes back to Today', async () => {
    const { user } = await renderFavorites();

    await user.click(screen.getByRole('link', { name: 'Today' }));

    expect(window.location.hash).toBe('#/');
  });
});

describe('Favorite details', () => {
  it('opens from a card and is read-only', async () => {
    const { user } = await renderFavorites();

    await user.click(await card(MARCUS));

    expect(window.location.hash).toBe('#/favorites/marcus-aurelius-001');
    expect(await screen.findByText(MARCUS)).toBeInTheDocument();
    expect(screen.getByText('Marcus Aurelius, c. 180')).toBeInTheDocument();
    expect(screen.getByText('SAVED 14.12.2026')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('goes back to the list', async () => {
    const { user } = await renderFavorites('/favorites/marcus-aurelius-001');

    await user.click(screen.getByRole('link', { name: 'Favorites' }));

    expect(window.location.hash).toBe('#/favorites');
    expect(await card(SENECA)).toBeInTheDocument();
  });

  it('redirects to the list for a quote that is not there', async () => {
    await renderFavorites('/favorites/missing-001');

    expect(await card(MARCUS)).toBeInTheDocument();
    expect(window.location.hash).toBe('#/favorites');
  });
});
