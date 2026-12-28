import {
  asLocalDate,
  formatDisplayDate,
  msUntilNextLocalMidnight,
  previousDay,
  toLocalDate,
} from '../../src/domain/localDate';

// The npm scripts run the tests in Pacific/Auckland, which is UTC+13 in December.
describe('toLocalDate', () => {
  it('uses the local date just after local midnight, while UTC is still on the day before', () => {
    expect(toLocalDate(new Date(2026, 11, 28, 0, 30))).toBe('2026-12-28');
  });

  it('uses the same date just before the next local midnight', () => {
    expect(toLocalDate(new Date(2026, 11, 28, 23, 59))).toBe('2026-12-28');
  });
});

describe('asLocalDate', () => {
  it('rejects a date that is not YYYY-MM-DD', () => {
    expect(() => asLocalDate('2026-3-14')).toThrow('2026-3-14');
  });
});

describe('previousDay', () => {
  it('crosses a year boundary', () => {
    expect(previousDay(asLocalDate('2026-01-01'))).toBe('2025-12-31');
  });

  it('lands on 29 February in a leap year', () => {
    expect(previousDay(asLocalDate('2028-03-01'))).toBe('2028-02-29');
  });
});

describe('msUntilNextLocalMidnight', () => {
  it('counts the time left in the local day', () => {
    expect(msUntilNextLocalMidnight(new Date(2026, 11, 28, 23, 0))).toBe(3_600_000);
  });

  it('counts a 23-hour day when daylight saving time starts', () => {
    expect(msUntilNextLocalMidnight(new Date(2026, 8, 27, 0, 0))).toBe(23 * 3_600_000);
  });
});

describe('formatDisplayDate', () => {
  it('shows a date as dd.mm.yyyy', () => {
    expect(formatDisplayDate(asLocalDate('2026-03-14'))).toBe('14.03.2026');
  });
});
