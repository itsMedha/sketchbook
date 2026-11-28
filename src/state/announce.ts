import type { Spread } from '../content/types';

/** What the live region says once the book settles on a spread view (PLAN.md 11). */
export function announcement(view: number, openCount: number, spread: Spread | undefined): string {
  if (view <= 0) return 'Front cover';
  if (view > openCount) return 'Back cover';
  const parts = [`Spread ${view} of ${openCount}`];
  if (spread?.label?.title) parts.push(spread.label.title);
  return parts.join(', ');
}
