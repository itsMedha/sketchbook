import { describe, expect, it } from 'vitest';
import { spreadCount } from './derive';
import { mobileLeaves, mobilePages, pageToSpread, spreadToPage } from './mobile';
import type { Book } from './types';

const book: Book = {
  title: 't',
  volume: 'v',
  years: 'y',
  aspectRatio: 0.707,
  cover: { front: 'cover', back: 'back', bandColor: '#000' },
  paper: 'paper',
  intro: { left: [], right: '' },
  outro: { message: '', links: [] },
  spreads: [
    { id: 'a', layout: 'single', right: { kind: 'art', src: 'a', alt: 'A' } },
    {
      id: 'b',
      layout: 'single',
      left: { kind: 'art', src: 'b-left', alt: 'B left' },
      right: { kind: 'art', src: 'b-right', alt: 'B right' },
    },
    { id: 'c', layout: 'full-bleed', image: { src: 'c', alt: 'C' } },
    { id: 'd', layout: 'single', right: { kind: 'blank' } },
  ],
};

const kinds = (b: Book) =>
  mobilePages(b).map((p) => `${p.spreadView}:${p.face.kind}${'src' in p.face ? `:${p.face.src}` : ''}`);

describe('mobilePages', () => {
  it('lists the cover, every page with something on it, and the back cover', () => {
    expect(kinds(book)).toEqual([
      '0:cover:cover',
      '1:art:a', // blank inside-front skipped
      '2:art:b-left',
      '2:art:b-right',
      '3:wide:c', // full-bleed as one wide page
      '4:blank', // an authored blank right page stays
      '6:cover:back', // the blank inside-back view (5) is dropped
    ]);
  });

  it('never starts a spread on a blank left page', () => {
    for (let i = 1; i < mobilePages(book).length; i++) {
      const page = mobilePages(book)[i];
      const prev = mobilePages(book)[i - 1];
      if (page && prev && page.spreadView !== prev.spreadView) expect(page.face.kind).not.toBe('none');
    }
  });

  it('handles an empty book', () => {
    expect(kinds({ ...book, spreads: [] })).toEqual(['0:cover:cover', '2:cover:back']);
  });
});

describe('mobileLeaves', () => {
  it('puts each page on its own leaf with an invisible back', () => {
    const leaves = mobileLeaves(mobilePages(book));
    expect(leaves).toHaveLength(7);
    expect(leaves[1]?.front).toEqual({ kind: 'art', src: 'a', alt: 'A' });
    expect(leaves.every((l) => l.back.kind === 'none')).toBe(true);
  });
});

describe('page ↔ spread mapping', () => {
  const pages = mobilePages(book);

  it('maps each page to its spread', () => {
    expect(pages.map((_, i) => pageToSpread(pages, i))).toEqual([0, 1, 2, 2, 3, 4, 6]);
  });

  it('maps a spread to its first page', () => {
    expect(spreadToPage(pages, 0)).toBe(0);
    expect(spreadToPage(pages, 2)).toBe(2);
    expect(spreadToPage(pages, 3)).toBe(4);
  });

  it('maps a spread with no pages to the next page', () => {
    expect(spreadToPage(pages, 5)).toBe(6);
    expect(spreadToPage(pages, spreadCount(book) + 1)).toBe(6);
  });

  it('round-trips spreads that have pages', () => {
    for (const v of [0, 1, 2, 3, 4, 6]) expect(pageToSpread(pages, spreadToPage(pages, v))).toBe(v);
  });
});
