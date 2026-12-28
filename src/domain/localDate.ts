/** A calendar date in the device's time zone, as `YYYY-MM-DD`. */
export type LocalDate = string & { readonly __brand: 'LocalDate' };

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function asLocalDate(iso: string): LocalDate {
  if (!ISO_DATE.test(iso)) {
    throw new Error(`Not a YYYY-MM-DD date: ${iso}`);
  }
  return iso as LocalDate;
}

export function toLocalDate(instant: Date): LocalDate {
  const year = String(instant.getFullYear()).padStart(4, '0');
  const month = String(instant.getMonth() + 1).padStart(2, '0');
  const day = String(instant.getDate()).padStart(2, '0');
  return asLocalDate(`${year}-${month}-${day}`);
}

export function previousDay(date: LocalDate): LocalDate {
  const [year, month, day] = splitDate(date);
  return toLocalDate(new Date(year, month - 1, day - 1));
}

export function msUntilNextLocalMidnight(instant: Date): number {
  const midnight = new Date(instant.getFullYear(), instant.getMonth(), instant.getDate() + 1);
  return midnight.getTime() - instant.getTime();
}

export function formatDisplayDate(date: LocalDate): string {
  const [year, month, day] = date.split('-');
  return `${day}.${month}.${year}`;
}

function splitDate(date: LocalDate): [number, number, number] {
  return date.split('-').map(Number) as [number, number, number];
}
