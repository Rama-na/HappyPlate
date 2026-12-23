/** Dates are plain local 'YYYY-MM-DD' strings, so they compare and store safely. */

export const CUTOFF_HOUR = 21;

const pad = (n: number) => String(n).padStart(2, '0');
export const iso = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const toDate = (s: string): Date => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (s: string, n: number): string => {
  const d = toDate(s);
  d.setDate(d.getDate() + n);
  return iso(d);
};
export const isSunday = (s: string): boolean => toDate(s).getDay() === 0;
export const today = (): string => iso(new Date());

/** The first day we can still cook for: order by 9 PM the night before, no Sundays. */
export function firstOpenDay(now = new Date()): string {
  let d = addDays(iso(now), now.getHours() >= CUTOFF_HOUR ? 2 : 1);
  if (isSunday(d)) d = addDays(d, 1);
  return d;
}

export function openDays(count: number): string[] {
  const out: string[] = [];
  let d = firstOpenDay();
  while (out.length < count) {
    if (!isSunday(d)) out.push(d);
    d = addDays(d, 1);
  }
  return out;
}

const fmt = (s: string, o: Intl.DateTimeFormatOptions) => toDate(s).toLocaleDateString('en-IN', o);
export const weekday = (s: string): string => fmt(s, { weekday: 'short' });
export const dayMonth = (s: string): string => fmt(s, { day: 'numeric', month: 'short' });
export const longDay = (s: string): string => fmt(s, { weekday: 'long', day: 'numeric', month: 'long' });
