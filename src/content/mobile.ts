import { contentSpreadAt, deriveLeaves, isDrawing, spreadCount } from './derive';
import type { Book, Leaf, LeafFace } from './types';

/**
 * Single-page mode (PLAN.md 10): the book as a list of single pages, one shown at a time.
 * - cover, then each spread's pages, then the back cover
 * - blank left pages are skipped (nobody lands on an empty screen), including real paper pages with no
 *   drawing (alt ''); so is a blank inside-back page
 * - a full-bleed spread becomes one page showing the whole wide image
 *
 * The book machine runs over these pages exactly as it runs over spreads: page m is leaf m's front, and
 * view m shows page m. Turning leaf m takes it away and reveals page m + 1.
 */
export interface MobilePage {
  face: LeafFace;
  /** the spread view this page belongs to (0 front cover … spreadCount + 1 back cover) */
  spreadView: number;
}

export function mobilePages(book: Book): MobilePage[] {
  const leaves = deriveLeaves(book);
  const openCount = spreadCount(book);
  const pages: MobilePage[] = [];
  const first = leaves[0];
  if (first) pages.push({ face: first.front, spreadView: 0 });

  for (let v = 1; v <= openCount; v++) {
    const spread = contentSpreadAt(book, v);
    if (spread?.layout === 'full-bleed' && spread.image) {
      pages.push({ face: { kind: 'wide', src: spread.image.src, alt: spread.image.alt }, spreadView: v });
      continue;
    }
    const left = leaves[v - 1]?.back;
    const right = leaves[v]?.front;
    if (left && (isDrawing(left) || left.kind === 'cover')) pages.push({ face: left, spreadView: v });
    // An authored spread keeps its right page even when blank; the extra inside-back view drops it.
    if (right && (right.kind !== 'blank' || spread)) pages.push({ face: right, spreadView: v });
  }

  const last = leaves.at(-1);
  if (last) pages.push({ face: last.back, spreadView: openCount + 1 });
  return pages;
}

/** Leaves for single-page mode: each page on its own leaf, with an invisible back. */
export function mobileLeaves(pages: MobilePage[]): Leaf[] {
  return pages.map((p, index) => ({ index, front: p.face, back: { kind: 'none' } }));
}

/** Page view → the spread view it belongs to. */
export function pageToSpread(pages: MobilePage[], view: number): number {
  const clamped = Math.max(0, Math.min(pages.length - 1, view));
  return pages[clamped]?.spreadView ?? 0;
}

/** Spread view → its first page (or the next page after it, for a spread with no pages of its own). */
export function spreadToPage(pages: MobilePage[], spreadView: number): number {
  const i = pages.findIndex((p) => p.spreadView >= spreadView);
  return i === -1 ? pages.length - 1 : i;
}
