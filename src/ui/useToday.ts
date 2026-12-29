import { useCallback, useEffect, useState } from 'react';

import type { TodayView } from '../application/today';
import { useServices } from './services';

/** Today's view, kept current across midnight and when the app is reopened. */
export function useToday() {
  const services = useServices();
  const [view, setView] = useState<TodayView | null>(null);
  const [error, setError] = useState<Error | null>(null);

  // State is set only when the promise settles, never while an effect is still running.
  const show = useCallback(
    (loading: Promise<TodayView>) =>
      loading.then(
        (loaded) => {
          setView(loaded);
          setError(null);
        },
        (cause: unknown) => {
          console.error(cause);
          setError(cause instanceof Error ? cause : new Error(String(cause)));
        },
      ),
    [],
  );

  const reload = useCallback(() => show(services.getTodayQuote()), [show, services]);

  useEffect(() => {
    const reloadIfVisible = () => {
      if (document.visibilityState === 'visible') void reload();
    };

    void reload();
    document.addEventListener('visibilitychange', reloadIfVisible);
    return () => document.removeEventListener('visibilitychange', reloadIfVisible);
  }, [reload]);

  // Every load produces a new `view`, which sets the timer for the next midnight again.
  useEffect(() => {
    if (!view) return;
    const timer = setTimeout(() => void reload(), services.msUntilNextDay() + 1000);
    return () => clearTimeout(timer);
  }, [view, reload, services]);

  async function acknowledge() {
    if (!view) return;
    await show(services.acknowledgeToday(view.date));
  }

  async function toggleFavorite() {
    if (!view) return;
    await show(services.toggleFavorite(view.quote.id).then(() => services.getTodayQuote()));
  }

  return { view, error, acknowledge, toggleFavorite };
}
