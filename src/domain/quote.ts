export type QuoteId = string;

export interface Quote {
  readonly id: QuoteId;
  readonly text: string;
  readonly author: string | null;
  /** Approximate year of the work or saying. Negative numbers are BC. */
  readonly year: number | null;
  readonly tags: readonly string[];
}
