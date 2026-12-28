import type { Quote } from './quote';

// Older dates are usually estimates, so years before this are shown with "c.".
const FIRST_EXACT_YEAR = 1500;

export function formatAuthor(author: string | null): string {
  return author ?? 'Unknown';
}

export function formatYear(year: number | null): string {
  if (year === null) return 'Year unknown';
  if (year < 0) return `c. ${Math.abs(year)} BC`;
  if (year < FIRST_EXACT_YEAR) return `c. ${year}`;
  return String(year);
}

export function formatAttribution({ author, year }: Pick<Quote, 'author' | 'year'>): string {
  return `${formatAuthor(author)}, ${formatYear(year)}`;
}

export function formatCardAttribution({ author, year }: Pick<Quote, 'author' | 'year'>): string {
  return `${formatAuthor(author)} · ${formatYear(year)}`.toUpperCase();
}
