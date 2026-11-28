import { describe, expect, it } from 'vitest';
import { spreadThumb, timelineThumb } from './thumbs';
import type { Book, Spread } from './types';

const book = { paper: 'paper-blank' } as Book;
const single: Spread = {
  id: 'a',
  layout: 'single',
  right: { kind: 'art', src: 'cat', alt: 'a cat' },
};
const leftOnly: Spread = {
  id: 'b',
  layout: 'single',
  left: { kind: 'art', src: 'plant', alt: 'a plant' },
  right: { kind: 'blank' },
};
const wide: Spread = { id: 'c', layout: 'full-bleed', image: { src: 'roofs', alt: 'rooftops' } };

describe('timelineThumb', () => {
  it('uses the right-hand art for a single spread', () => {
    expect(timelineThumb(book, single)).toEqual({ src: 'cat', wide: false });
  });

  it('falls back to the left page when the right is blank', () => {
    expect(timelineThumb(book, leftOnly)).toEqual({ src: 'plant', wide: false });
  });

  it('shows full-bleed spreads double width', () => {
    expect(timelineThumb(book, wide)).toEqual({ src: 'roofs', wide: true });
  });

  it('shows paper for an empty spread', () => {
    expect(timelineThumb(book, { id: 'd', layout: 'single' })).toEqual({ src: 'paper-blank', wide: false });
  });
});

describe('spreadThumb', () => {
  it('shows both pages, with paper for blank ones', () => {
    expect(spreadThumb(book, single)).toEqual({
      kind: 'pages',
      left: 'paper-blank',
      right: 'cat',
      alt: 'a cat',
    });
    expect(spreadThumb(book, leftOnly)).toMatchObject({ left: 'plant', right: 'paper-blank' });
  });

  it('shows the whole wide image for full-bleed spreads', () => {
    expect(spreadThumb(book, wide)).toEqual({ kind: 'wide', src: 'roofs', alt: 'rooftops' });
  });
});
