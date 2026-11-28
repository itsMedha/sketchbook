import type { ArtSide, Book, Leaf, LeafFace, PageSide, Spread } from './types';

/**
 * Views ("spreads" in the state machine) are numbered by how many leaves are turned:
 *   0             closed, front cover showing
 *   1..n          open, showing book.spreads[k-1]
 *   n+1           open, last page's verso + inside back cover
 *   n+2           closed, back cover showing
 * where n = book.spreads.length.
 */

const BLANK: PageSide = { kind: 'blank' };

export interface NormalisedSpread {
  left: PageSide;
  right: PageSide;
}

export function normaliseSpread(spread: Spread): NormalisedSpread {
  if (spread.layout === 'full-bleed') {
    if (!spread.image) throw new Error(`full-bleed spread "${spread.id}" is missing its image`);
    const { src, alt } = spread.image;
    return {
      left: { kind: 'art', src, alt, half: 'left' },
      right: { kind: 'art', src, alt, half: 'right' },
    };
  }
  return { left: spread.left ?? BLANK, right: spread.right ?? BLANK };
}

export function deriveLeaves(book: Book): Leaf[] {
  const spreads = book.spreads.map(normaliseSpread);
  const n = spreads.length;
  const leaves: Leaf[] = [];

  // Leaf 0: the front cover. Its back is the left page of the first spread. If the first spread
  // has no art on its left, that page is the inside of the front cover.
  const firstLeft = spreads[0]?.left;
  const insideFront = firstLeft?.kind === 'art' ? firstLeft : (book.cover.insideFront ?? BLANK);
  leaves.push({ index: 0, front: cover(book.cover.front, 'front'), back: insideFront });

  // Leaves 1..n: the paper pages. Leaf j carries spread j-1's right page and spread j's left page.
  // The last paper leaf's back is its plain verso.
  spreads.forEach((spread, i) => {
    const next = spreads[i + 1];
    leaves.push({ index: i + 1, front: spread.right, back: next ? next.left : BLANK });
  });

  // Final leaf: the back cover. Its front is the inside of the back cover.
  leaves.push({
    index: n + 1,
    front: book.cover.insideBack ?? BLANK,
    back: cover(book.cover.back, 'back'),
  });

  return leaves;
}

/** Number of open views (1..spreadCount). The closed back cover is view spreadCount + 1. */
export function spreadCount(book: Book): number {
  return book.spreads.length + 1;
}

/** The faces visible at a view. `null` means there is nothing on that side (book is closed). */
export function facesAt(leaves: Leaf[], view: number): { left: LeafFace | null; right: LeafFace | null } {
  return {
    left: view > 0 ? (leaves[view - 1]?.back ?? null) : null,
    right: view < leaves.length ? (leaves[view]?.front ?? null) : null,
  };
}

/** The authored spread shown at an open view, if any (the final inside-back view has none). */
export function contentSpreadAt(book: Book, view: number): Spread | undefined {
  return view >= 1 ? book.spreads[view - 1] : undefined;
}

function cover(src: string, which: 'front' | 'back'): LeafFace {
  return { kind: 'cover', src, which };
}

/** A page with a drawing on it. An art side with empty alt text is just paper (a real blank page). */
export function isDrawing(face: LeafFace | undefined): face is ArtSide {
  return face?.kind === 'art' && face.alt !== '';
}
