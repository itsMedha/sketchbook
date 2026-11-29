import { describe, expect, it } from 'vitest';
import {
  bookShift,
  isTurned,
  leafDistance,
  leafZIndex,
  loadsEagerly,
  deskPill,
  pillText,
  showsImages,
  viewKind,
} from './view';

const OPEN = 11; // views 1..11 open, 12 = closed back

describe('viewKind', () => {
  it('names the closed and open views', () => {
    expect(viewKind(0, OPEN)).toBe('closed-front');
    expect(viewKind(1, OPEN)).toBe('open');
    expect(viewKind(OPEN, OPEN)).toBe('open');
    expect(viewKind(OPEN + 1, OPEN)).toBe('closed-back');
  });
});

describe('isTurned', () => {
  it('turns every leaf before the view', () => {
    expect(isTurned(0, 0)).toBe(false);
    expect(isTurned(0, 1)).toBe(true);
    expect(isTurned(3, 3)).toBe(false);
    expect(isTurned(3, 4)).toBe(true);
  });
});

describe('leafZIndex', () => {
  const n = OPEN + 2; // leaves

  it('stacks unturned leaves with the lowest index on top', () => {
    expect(leafZIndex(3, 3, n)).toBeGreaterThan(leafZIndex(4, 3, n));
  });

  it('stacks turned leaves with the highest index on top', () => {
    expect(leafZIndex(2, 3, n)).toBeGreaterThan(leafZIndex(1, 3, n));
  });

  it('puts the turning leaf above everything', () => {
    const all = Array.from({ length: n }, (_, j) => leafZIndex(j, 5, n));
    expect(leafZIndex(5, 5, n, true)).toBeGreaterThan(Math.max(...all));
  });

  it('shows the right faces on top at every view', () => {
    for (let view = 0; view <= OPEN + 1; view++) {
      const z = Array.from({ length: n }, (_, j) => leafZIndex(j, view, n));
      const left = Array.from({ length: n }, (_, j) => j).filter((j) => isTurned(j, view));
      const right = Array.from({ length: n }, (_, j) => j).filter((j) => !isTurned(j, view));
      if (left.length) expect(Math.max(...left.map((j) => z[j] ?? -1))).toBe(z[view - 1]);
      if (right.length) expect(Math.max(...right.map((j) => z[j] ?? -1))).toBe(z[view]);
    }
  });
});

describe('bookShift', () => {
  it('centres the closed book and leaves the open spread in place', () => {
    expect(bookShift(0, OPEN)).toBe(-0.5);
    expect(bookShift(4, OPEN)).toBe(0);
    expect(bookShift(OPEN + 1, OPEN)).toBe(0.5);
  });
});

describe('image windows', () => {
  it('measures distance to the nearest view a leaf appears in', () => {
    expect(leafDistance(5, 5)).toBe(0); // front is the right page now
    expect(leafDistance(4, 5)).toBe(0); // back is the left page now
    expect(leafDistance(8, 5)).toBe(3);
    expect(leafDistance(0, 5)).toBe(4);
  });

  it('renders images within ±3 and loads eagerly within ±2', () => {
    expect(showsImages(8, 5)).toBe(true);
    expect(showsImages(9, 5)).toBe(false);
    expect(loadsEagerly(7, 5)).toBe(true);
    expect(loadsEagerly(8, 5)).toBe(false);
  });
});

describe('pillText', () => {
  it('labels covers and open pages', () => {
    expect(pillText(0, OPEN)).toBe('cover');
    expect(pillText(7, OPEN)).toBe('page 7 of 11');
    expect(pillText(OPEN + 1, OPEN)).toBe('back cover');
  });
});

describe('deskPill', () => {
  // 16 drawings → 17 open views (the last is the inside back), 18 = back cover.
  it('counts the drawings, not the open views', () => {
    expect(deskPill(8, 17, 16)).toEqual({ kind: 'page', n: 8, total: 16 });
    expect(deskPill(16, 17, 16)).toEqual({ kind: 'page', n: 16, total: 16 });
  });

  it('names the covers and the inside back', () => {
    expect(deskPill(0, 17, 16)).toEqual({ kind: 'text', text: 'cover' });
    expect(deskPill(17, 17, 16)).toEqual({ kind: 'text', text: 'inside back' });
    expect(deskPill(18, 17, 16)).toEqual({ kind: 'text', text: 'back cover' });
  });
});
