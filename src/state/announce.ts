import type { Spread } from '../content/types';

const MONTHS: Record<string, string> = {
  jan: 'January',
  feb: 'February',
  mar: 'March',
  apr: 'April',
  may: 'May',
  jun: 'June',
  july: 'July',
  jul: 'July',
  aug: 'August',
  sep: 'September',
  sept: 'September',
  oct: 'October',
  nov: 'November',
  dec: 'December',
};

/** "14 july 2025" → "14 July 2025", "2 aug 2025" → "2 August 2025". Anything else is left as it is. */
export function speakableDate(date: string): string {
  return date
    .split(' ')
    .map((w) => MONTHS[w.toLowerCase()] ?? w)
    .join(' ');
}

/** What the live region says once the book settles on a spread view (PLAN.md 11). */
export function announcement(view: number, openCount: number, spread: Spread | undefined): string {
  if (view <= 0) return 'Front cover';
  if (view > openCount) return 'Back cover';
  const parts = [`Spread ${view} of ${openCount}`];
  if (spread?.date) parts.push(speakableDate(spread.date));
  if (spread?.label?.title) parts.push(spread.label.title);
  return parts.join(', ');
}
