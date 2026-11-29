/**
 * Pure helpers that turn a view index into what the book looks like at rest.
 * View = number of turned leaves (see derive.ts): 0 closed front, 1..openCount open, openCount + 1 closed back.
 */

/** Spreads this far from the current view render their real images; the rest show paper. */
export const IMAGE_WINDOW = 3;
/** Spreads this far from the current view load eagerly; the rest load lazily. */
export const EAGER_WINDOW = 2;

export type ViewKind = 'closed-front' | 'open' | 'closed-back';

export function viewKind(view: number, openCount: number): ViewKind {
  if (view <= 0) return 'closed-front';
  if (view >= openCount + 1) return 'closed-back';
  return 'open';
}

/** Leaf j is turned (lying on the left) once the view has passed it. */
export function isTurned(leaf: number, view: number): boolean {
  return leaf < view;
}

/** PLAN.md 9.2: unturned leaf j → n - j, turned leaf j → j, the turning leaf → n + 10. */
export function leafZIndex(leaf: number, view: number, leafCount: number, turning = false): number {
  if (turning) return leafCount + 10;
  return isTurned(leaf, view) ? leaf : leafCount - leaf;
}

/**
 * How far the book shifts sideways, in page widths. A closed book is one page wide, so it moves half a
 * page to sit centred: left when the front cover shows on the right, right when the back cover shows on the left.
 */
export function bookShift(view: number, openCount: number): number {
  const kind = viewKind(view, openCount);
  if (kind === 'closed-front') return -0.5;
  if (kind === 'closed-back') return 0.5;
  return 0;
}

/**
 * Which views a leaf's faces appear in: its front is the right page at view j, its back is the left page
 * at view j + 1. Returns the distance from the current view to the nearest of those.
 */
export function leafDistance(leaf: number, view: number): number {
  return Math.min(Math.abs(view - leaf), Math.abs(view - (leaf + 1)));
}

export function showsImages(leaf: number, view: number): boolean {
  return leafDistance(leaf, view) <= IMAGE_WINDOW;
}

export function loadsEagerly(leaf: number, view: number): boolean {
  return leafDistance(leaf, view) <= EAGER_WINDOW;
}

/** Text for the page pill in the top bar. */
export function pillText(view: number, openCount: number): string {
  const kind = viewKind(view, openCount);
  if (kind === 'closed-front') return 'cover';
  if (kind === 'closed-back') return 'back cover';
  return `page ${view} of ${openCount}`;
}

export type DeskPill =
  { kind: 'page'; n: number; total: number } | { kind: 'text'; text: 'cover' | 'back cover' | 'inside back' };

/**
 * The v3 desk's page pill (LAYOUT-v3): it counts the drawings' spreads (`page 8 of 16`). The extra open view
 * after the last spread (its back and the inside of the back cover) reads `inside back`.
 */
export function deskPill(spreadView: number, spreadOpenCount: number, spreads: number): DeskPill {
  const kind = viewKind(spreadView, spreadOpenCount);
  if (kind === 'closed-front') return { kind: 'text', text: 'cover' };
  if (kind === 'closed-back') return { kind: 'text', text: 'back cover' };
  if (spreadView > spreads) return { kind: 'text', text: 'inside back' };
  return { kind: 'page', n: spreadView, total: spreads };
}
