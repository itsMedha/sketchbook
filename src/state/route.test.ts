import { describe, expect, it } from 'vitest';
import { formatHash, parseHash } from './route';

const OPEN = 13;

describe('parseHash', () => {
  it('reads the cover routes', () => {
    expect(parseHash('', OPEN)).toBe(0);
    expect(parseHash('#', OPEN)).toBe(0);
    expect(parseHash('#/', OPEN)).toBe(0);
    expect(parseHash('#/end', OPEN)).toBe(OPEN + 1);
  });

  it('reads spreads, 1-based', () => {
    expect(parseHash('#/p/1', OPEN)).toBe(1);
    expect(parseHash('#/p/5', OPEN)).toBe(5);
    expect(parseHash('#/p/5/', OPEN)).toBe(5);
  });

  it('clamps out-of-range spreads', () => {
    expect(parseHash('#/p/0', OPEN)).toBe(1);
    expect(parseHash('#/p/999', OPEN)).toBe(OPEN);
  });

  it('ignores anything else', () => {
    expect(parseHash('#/p/abc', OPEN)).toBeNull();
    expect(parseHash('#/p/-2', OPEN)).toBeNull();
    expect(parseHash('#/grid', OPEN)).toBeNull();
    expect(parseHash('#top', OPEN)).toBeNull();
  });
});

describe('formatHash', () => {
  it('writes each kind of view', () => {
    expect(formatHash(0, OPEN)).toBe('#/');
    expect(formatHash(7, OPEN)).toBe('#/p/7');
    expect(formatHash(OPEN + 1, OPEN)).toBe('#/end');
  });

  it('round-trips every view', () => {
    for (let v = 0; v <= OPEN + 1; v++) expect(parseHash(formatHash(v, OPEN), OPEN)).toBe(v);
  });
});
