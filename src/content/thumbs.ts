import { normaliseSpread } from './derive';
import type { Book, Spread } from './types';

/** Image names to show for one spread in small form. */
export type SpreadThumb =
  { kind: 'wide'; src: string; alt: string } | { kind: 'pages'; left: string; right: string; alt: string };

/** Both pages of a spread (the grid): a wide image for full-bleed, otherwise each page or the paper. */
export function spreadThumb(book: Book, spread: Spread): SpreadThumb {
  if (spread.layout === 'full-bleed' && spread.image) {
    return { kind: 'wide', src: spread.image.src, alt: spread.image.alt };
  }
  const { left, right } = normaliseSpread(spread);
  const alt = [left, right].flatMap((p) => (p.kind === 'art' ? [p.alt] : [])).join(' / ');
  return {
    kind: 'pages',
    left: left.kind === 'art' ? left.src : book.paper,
    right: right.kind === 'art' ? right.src : book.paper,
    alt,
  };
}

/**
 * One image per spread (the timeline): the full-bleed image (shown double width), otherwise the page
 * with the art on it, the right page first.
 */
export function timelineThumb(book: Book, spread: Spread): { src: string; wide: boolean } {
  if (spread.layout === 'full-bleed' && spread.image) return { src: spread.image.src, wide: true };
  const { left, right } = normaliseSpread(spread);
  if (right.kind === 'art') return { src: right.src, wide: false };
  if (left.kind === 'art') return { src: left.src, wide: false };
  return { src: book.paper, wide: false };
}
