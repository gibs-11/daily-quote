import type { Clock, RandomSource } from '../application/ports';

export const systemClock: Clock = {
  now: () => new Date(),
};

export const mathRandom: RandomSource = {
  next: () => Math.random(),
};

/** Asks the browser not to evict the app's data. Best effort: it may say no. */
export async function requestPersistentStorage(): Promise<boolean> {
  try {
    return (await navigator.storage?.persist?.()) ?? false;
  } catch {
    return false;
  }
}
