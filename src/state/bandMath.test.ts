import { describe, expect, it } from 'vitest';
import { bandEndLag, bandPath, bandStretch, flyAway, shouldSnap } from './bandMath';

describe('shouldSnap', () => {
  it('snaps only past 70px, either way', () => {
    expect(shouldSnap(0)).toBe(false);
    expect(shouldSnap(70)).toBe(false);
    expect(shouldSnap(71)).toBe(true);
    expect(shouldSnap(-71)).toBe(true);
    expect(shouldSnap(-40)).toBe(false);
  });
});

describe('flyAway', () => {
  it('flies off the way it was pulled', () => {
    expect(flyAway(90)).toEqual({ x: 300, rotate: 25 });
    expect(flyAway(-90)).toEqual({ x: -300, rotate: -25 });
  });

  it('goes right when removed without a pull', () => {
    expect(flyAway(0)).toEqual({ x: 300, rotate: 25 });
  });
});

describe('stretch and bend', () => {
  it('stretches a little, capped', () => {
    expect(bandStretch(0)).toBe(1);
    expect(bandStretch(75)).toBeCloseTo(1.03);
    expect(bandStretch(-150)).toBeCloseTo(1.06);
    expect(bandStretch(500)).toBeCloseTo(1.06);
  });

  it('keeps the ends mostly where they were', () => {
    expect(bandEndLag(0)).toBe(0);
    // pulled 80px: the ends trail 60px behind, so they've only moved 20px
    expect(80 - bandEndLag(80)).toBe(20);
    expect(bandEndLag(-40)).toBe(-30);
  });

  it('builds a curve whose middle stays at cx', () => {
    expect(bandPath(10, 200, 0)).toBe('M 10 0 Q 10 100 10 200');
    expect(bandPath(100, 200, 30)).toBe('M 70 0 Q 130 100 70 200');
    // quadratic midpoint = (start + 2·control + end) / 4
    expect((70 + 2 * 130 + 70) / 4).toBe(100);
  });
});
