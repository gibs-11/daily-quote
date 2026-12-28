export type QuoteId = string;

export interface Quote {
  readonly id: QuoteId;
  readonly text: string;
  readonly author: string | null;
  /** Approximate year of the work or saying. Negative numbers are BC. */
  readonly year: number | null;
  readonly tags: readonly string[];
}

export class QuoteDataError extends Error {
  readonly problems: string[];

  constructor(problems: string[]) {
    super(`Invalid quote data:\n${problems.join('\n')}`);
    this.name = 'QuoteDataError';
    this.problems = problems;
  }
}

const QUOTE_ID = /^[a-z0-9]+(-[a-z0-9]+)*-\d{3}$/;
const TAG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Turns untyped data into quotes, or throws one error that lists everything wrong with it. */
export function parseQuotes(raw: unknown, { minCount = 1 }: { minCount?: number } = {}): Quote[] {
  if (!Array.isArray(raw)) {
    throw new QuoteDataError(['Expected an array of quotes']);
  }
  const entries: unknown[] = raw;
  const problems: string[] = [];

  if (entries.length < minCount) {
    problems.push(`Expected at least ${minCount} quotes, found ${entries.length}`);
  }
  const quotes = entries.flatMap((entry, index) => {
    const report = (problem: string) => problems.push(`${labelOf(entry, index)}: ${problem}`);
    return parseQuote(entry, report) ?? [];
  });
  problems.push(...findDuplicateIds(entries));

  if (problems.length > 0) {
    throw new QuoteDataError(problems);
  }
  return quotes;
}

/** Checks the fields of one entry. Returns nothing if any of them is wrong. */
function parseQuote(entry: unknown, report: (problem: string) => void): Quote | undefined {
  if (!isObject(entry)) {
    report('not an object');
    return undefined;
  }
  const { id, text, author, year, tags } = entry;

  const validId = isQuoteId(id);
  const validText = isFilled(text);
  const validAuthor = author === null || isFilled(author);
  const validYear = year === null || isInteger(year);
  const validTags = Array.isArray(tags) && tags.every(isTag);

  if (!validId) report('id must look like "author-slug-001"');
  if (!validText) report('text must be a non-empty string');
  if (!validAuthor) report('author must be a non-empty string or null');
  if (!validYear) report('year must be an integer or null');
  if (!validTags) report('tags must be an array of lowercase kebab-case strings');

  if (validId && validText && validAuthor && validYear && validTags) {
    return { id, text, author, year, tags };
  }
  return undefined;
}

function findDuplicateIds(entries: readonly unknown[]): string[] {
  const seenIds = new Set<QuoteId>();

  return entries.flatMap((entry, index) => {
    const id = isObject(entry) ? entry.id : undefined;
    if (!isQuoteId(id)) return [];
    if (seenIds.has(id)) return `${labelOf(entry, index)}: id is a duplicate`;
    seenIds.add(id);
    return [];
  });
}

/** Names an entry in an error message, with its id when it has one. */
function labelOf(entry: unknown, index: number): string {
  const id = isObject(entry) ? entry.id : undefined;
  return typeof id === 'string' ? `quotes[${index}] (${id})` : `quotes[${index}]`;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isQuoteId(value: unknown): value is QuoteId {
  return typeof value === 'string' && QUOTE_ID.test(value);
}

function isFilled(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

function isInteger(value: unknown): value is number {
  return Number.isInteger(value);
}

function isTag(value: unknown): value is string {
  return typeof value === 'string' && TAG.test(value);
}
