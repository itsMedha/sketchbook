/** Pure sizing maths for the book. `useBookSize` wraps this with a resize listener. */

/** Below this width the book shows one page at a time (PLAN.md 10). */
export const DESKTOP_MIN_WIDTH = 1000;

export interface BookSize {
  pageW: number;
  pageH: number;
}

/**
 * Width the desktop layout needs beside the book: two 180px margin columns, two grid gaps and the
 * stage padding. Keep in sync with Stage.module.css and tokens.css (--margin-gap, --gutter).
 */
export const SIDE_RESERVE = 2 * 180 + 2 * 48 + 2 * 24;
/**
 * Height the desktop layout needs above and below the book: top bar, date, hint, timeline, toolbar and
 * the gaps between them. Keep in sync with tokens.css and the Stage / Timeline / Toolbar styles.
 */
export const VERTICAL_RESERVE = 300;
/** Stage padding on each side (--gutter). */
export const GUTTER = 24;

/**
 * The open spread (two pages) fits inside `min(70vw, 1100px)` × `72vh` at the book's aspect ratio,
 * never squeezes the margin columns below their 180px minimum, and on desktop leaves room for the
 * controls above and below it (the page doesn't scroll there).
 * Below 1000px (single-page mode) one page takes about 92vw (inside the gutters), up to 72vh tall.
 * Sizes are floored to whole pixels so page edges stay crisp.
 */
export function computeBookSize(viewportW: number, viewportH: number, aspectRatio: number): BookSize {
  if (viewportW <= 0 || viewportH <= 0 || aspectRatio <= 0) return { pageW: 0, pageH: 0 };
  if (viewportW < DESKTOP_MIN_WIDTH) {
    const maxPageW = Math.min(viewportW * 0.92, viewportW - 2 * GUTTER);
    const pageH = Math.min(viewportH * 0.72, maxPageW / aspectRatio);
    const pageW = Math.floor(pageH * aspectRatio);
    return { pageW, pageH: Math.floor(pageW / aspectRatio) };
  }
  const maxSpreadW = Math.min(viewportW * 0.7, 1100, viewportW - SIDE_RESERVE);
  const maxPageH = Math.min(viewportH * 0.72, viewportH - VERTICAL_RESERVE);
  const pageH = Math.min(maxPageH, maxSpreadW / (2 * aspectRatio));
  const pageW = Math.floor(pageH * aspectRatio);
  return { pageW, pageH: Math.floor(pageW / aspectRatio) };
}
