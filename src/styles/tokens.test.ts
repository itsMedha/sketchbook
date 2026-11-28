import { afterEach, describe, expect, it } from 'vitest';
import { parseCubicBezier, parseMs, readEase, readMs } from './tokens';

describe('parseMs', () => {
  it('reads ms and s', () => {
    expect(parseMs('750ms')).toBe(750);
    expect(parseMs(' 1.1s ')).toBe(1100);
  });

  it('rejects anything else', () => {
    expect(parseMs('')).toBeNull();
    expect(parseMs('fast')).toBeNull();
  });
});

describe('parseCubicBezier', () => {
  it('reads the four numbers', () => {
    expect(parseCubicBezier('cubic-bezier(.645, .045, .355, 1)')).toEqual([0.645, 0.045, 0.355, 1]);
  });

  it('rejects bad input', () => {
    expect(parseCubicBezier('ease-in-out')).toBeNull();
    expect(parseCubicBezier('cubic-bezier(1, 2, 3)')).toBeNull();
  });
});

describe('readMs / readEase', () => {
  afterEach(() => {
    document.documentElement.style.removeProperty('--flip-ms');
  });

  it('reads the live custom property', () => {
    document.documentElement.style.setProperty('--flip-ms', '20ms');
    expect(readMs('--flip-ms')).toBe(20);
  });

  it('falls back to the tokens.css values when the stylesheet is missing', () => {
    expect(readMs('--flip-ms')).toBe(750);
    expect(readMs('--jump-gap-ms')).toBe(60);
    expect(readEase('--ease-page')).toEqual([0.645, 0.045, 0.355, 1]);
  });
});
