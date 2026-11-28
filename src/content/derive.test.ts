import { describe, expect, it } from 'vitest';
import { contentSpreadAt, deriveLeaves, facesAt, normaliseSpread, spreadCount } from './derive';
import type { Book, Spread } from './types';

const art = (src: string) => ({ kind: 'art' as const, src, alt: src });
const blank = { kind: 'blank' as const };

function makeBook(spreads: Spread[], cover: Partial<Book['cover']> = {}): Book {
  return {
    title: 't',
    volume: 'v',
    years: 'y',
    aspectRatio: 0.707,
    cover: { front: 'cover', back: 'back-cover', bandColor: '#000', ...cover },
    paper: 'paper-blank',
    intro: { left: [], right: '' },
    outro: { message: '', links: [] },
    spreads,
  };
}

const single = (id: string, extra: Partial<Spread> = {}): Spread => ({
  id,
  layout: 'single',
  right: art(id),
  ...extra,
});
const wide = (id: string): Spread => ({ id, layout: 'full-bleed', image: { src: id, alt: id } });

describe('normaliseSpread', () => {
  it('defaults a single spread to a blank left page', () => {
    expect(normaliseSpread(single('a'))).toEqual({ left: blank, right: art('a') });
  });

  it('splits a full-bleed image into two halves', () => {
    expect(normaliseSpread(wide('w'))).toEqual({
      left: { ...art('w'), half: 'left' },
      right: { ...art('w'), half: 'right' },
    });
  });

  it('throws when a full-bleed spread has no image', () => {
    expect(() => normaliseSpread({ id: 'x', layout: 'full-bleed' })).toThrow(/missing its image/);
  });
});

describe('deriveLeaves', () => {
  it('handles an empty book: cover leaf + back cover leaf', () => {
    const leaves = deriveLeaves(makeBook([]));
    expect(leaves).toEqual([
      { index: 0, front: { kind: 'cover', src: 'cover', which: 'front' }, back: blank },
      { index: 1, front: blank, back: { kind: 'cover', src: 'back-cover', which: 'back' } },
    ]);
    expect(spreadCount(makeBook([]))).toBe(1);
  });

  it('lays out single spreads with blank left pages', () => {
    const book = makeBook([single('a'), single('b')]);
    const leaves = deriveLeaves(book);
    expect(leaves).toHaveLength(4);
    expect(facesAt(leaves, 1)).toEqual({ left: blank, right: art('a') });
    expect(facesAt(leaves, 2)).toEqual({ left: blank, right: art('b') });
    // last verso + inside back cover
    expect(facesAt(leaves, 3)).toEqual({ left: blank, right: blank });
  });

  it('uses insideFront / insideBack when given', () => {
    const book = makeBook([single('a')], { insideFront: art('if'), insideBack: art('ib') });
    const leaves = deriveLeaves(book);
    expect(facesAt(leaves, 1)).toEqual({ left: art('if'), right: art('a') });
    expect(facesAt(leaves, 2)).toEqual({ left: blank, right: art('ib') });
  });

  it("lets the first spread's own left art win over insideFront", () => {
    const book = makeBook([single('a', { left: art('a-left') })], { insideFront: art('if') });
    expect(facesAt(deriveLeaves(book), 1).left).toEqual(art('a-left'));
  });

  it('puts the halves of a full-bleed image on facing pages', () => {
    const book = makeBook([single('a'), wide('w'), single('b')]);
    const leaves = deriveLeaves(book);
    const view = facesAt(leaves, 2);
    expect(view.left).toEqual({ ...art('w'), half: 'left' });
    expect(view.right).toEqual({ ...art('w'), half: 'right' });
    // the halves sit on different leaves: back of leaf 1, front of leaf 2
    expect(leaves[1]?.back).toEqual(view.left);
    expect(leaves[2]?.front).toEqual(view.right);
  });

  it('handles a full-bleed first spread', () => {
    const leaves = deriveLeaves(makeBook([wide('w')]));
    expect(facesAt(leaves, 1)).toEqual({
      left: { ...art('w'), half: 'left' },
      right: { ...art('w'), half: 'right' },
    });
  });

  it('handles a mix and keeps every view consistent with its authored spread', () => {
    const spreads = [single('a'), wide('w1'), single('b', { left: art('b-left') }), wide('w2'), single('c')];
    const book = makeBook(spreads);
    const leaves = deriveLeaves(book);
    expect(leaves).toHaveLength(spreads.length + 2);
    expect(leaves.map((l) => l.index)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    spreads.forEach((spread, i) => {
      expect(contentSpreadAt(book, i + 1)).toBe(spread);
      expect(facesAt(leaves, i + 1)).toEqual(normaliseSpread(spread));
    });
  });

  it('shows only the covers when closed', () => {
    const leaves = deriveLeaves(makeBook([single('a')]));
    expect(facesAt(leaves, 0)).toEqual({
      left: null,
      right: { kind: 'cover', src: 'cover', which: 'front' },
    });
    expect(facesAt(leaves, leaves.length)).toEqual({
      left: { kind: 'cover', src: 'back-cover', which: 'back' },
      right: null,
    });
  });
});

describe('contentSpreadAt', () => {
  it('maps open views to authored spreads', () => {
    const book = makeBook([single('a'), single('b')]);
    expect(contentSpreadAt(book, 0)).toBeUndefined();
    expect(contentSpreadAt(book, 1)?.id).toBe('a');
    expect(contentSpreadAt(book, 2)?.id).toBe('b');
    expect(contentSpreadAt(book, 3)).toBeUndefined();
  });
});
