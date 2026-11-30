import { describe, expect, it } from 'vitest';
import { computeBookSize, PHONE_LACE_W, PHONE_SIDE, SIDE_RESERVE, VERTICAL_RESERVE } from './bookSize';

const A = 0.707;

describe('computeBookSize', () => {
  it('is limited by height on a typical laptop, leaving room for the controls', () => {
    const { pageW, pageH } = computeBookSize(1440, 900, A);
    // 900 - 300 = 600px tall (less than 72vh = 648); 2 pages × 424 = 848px < 1008px
    expect(pageH).toBeLessThanOrEqual(900 - VERTICAL_RESERVE);
    expect(pageH).toBeGreaterThan(590);
    expect(2 * pageW).toBeLessThanOrEqual(1008);
  });

  it('is limited by 70vw on a tall desktop window', () => {
    const { pageW } = computeBookSize(1600, 2400, A);
    expect(2 * pageW).toBeLessThanOrEqual(1100);
    expect(2 * pageW).toBeGreaterThan(1090);
  });

  it('leaves room for both 180px margins on a small desktop', () => {
    const { pageW } = computeBookSize(1000, 1400, A);
    expect(2 * pageW).toBeLessThanOrEqual(1000 - SIDE_RESERVE);
    expect(2 * pageW).toBeGreaterThan(1000 - SIDE_RESERVE - 4);
  });

  it('never exceeds 1100px wide on huge screens', () => {
    const { pageW } = computeBookSize(3840, 2160, A);
    expect(2 * pageW).toBeLessThanOrEqual(1100);
  });

  it('on a phone, sizes the page so its frame and lace fill the width', () => {
    const { pageW } = computeBookSize(390, 844, A);
    const lace = pageW * PHONE_LACE_W;
    expect(lace).toBeLessThanOrEqual(390 - 2 * PHONE_SIDE);
    expect(lace).toBeGreaterThan(390 - 2 * PHONE_SIDE - 4);
  });

  it('keeps a tablet page within 60vh', () => {
    const { pageW, pageH } = computeBookSize(900, 1000, A);
    expect(pageH).toBeLessThanOrEqual(600);
    expect(pageW * PHONE_LACE_W).toBeLessThanOrEqual(900 - 2 * PHONE_SIDE);
  });

  it('keeps the aspect ratio within a pixel', () => {
    const { pageW, pageH } = computeBookSize(1440, 900, A);
    expect(Math.abs(pageW / A - pageH)).toBeLessThanOrEqual(1);
  });

  it('returns whole pixels', () => {
    const { pageW, pageH } = computeBookSize(1337, 811, A);
    expect(Number.isInteger(pageW)).toBe(true);
    expect(Number.isInteger(pageH)).toBe(true);
  });

  it('returns zero for a zero viewport', () => {
    expect(computeBookSize(0, 0, A)).toEqual({ pageW: 0, pageH: 0 });
  });
});
