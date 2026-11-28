import { describe, expect, it } from 'vitest';
import {
  angleFromPointer,
  castShadowOpacity,
  castShadowReach,
  castShadowSide,
  lift,
  liftTilt,
  liftZ,
  peekAngle,
  progress,
  restAngle,
  shadeOpacity,
  shouldCommit,
  stackLayers,
  targetAngle,
  velocityFromSamples,
  zoneAt,
} from './flipMath';

const spine = 500;
const pageW = 400;

describe('angles', () => {
  it('rest and target angles', () => {
    expect(restAngle(false)).toBe(0);
    expect(restAngle(true)).toBe(-180);
    expect(targetAngle('fwd')).toBe(-180);
    expect(targetAngle('back')).toBe(0);
  });

  it('peeks the right page left and the left page right', () => {
    expect(peekAngle('right')).toBe(-12);
    expect(peekAngle('left')).toBe(-168);
  });
});

describe('angleFromPointer', () => {
  it('maps the right outer edge to 0 and the left outer edge to -180', () => {
    expect(angleFromPointer(spine + pageW, spine, pageW)).toBeCloseTo(0);
    expect(angleFromPointer(spine, spine, pageW)).toBe(-90);
    expect(angleFromPointer(spine - pageW, spine, pageW)).toBe(-180);
  });

  it('clamps past the edges', () => {
    expect(angleFromPointer(spine + pageW + 100, spine, pageW)).toBeCloseTo(0);
    expect(angleFromPointer(spine - pageW - 100, spine, pageW)).toBe(-180);
  });

  it('maps a single page from its right edge (0) to its hinge on the left (-180)', () => {
    const left = 20;
    expect(angleFromPointer(left + pageW, left, pageW, 1)).toBeCloseTo(0);
    expect(angleFromPointer(left + pageW / 2, left, pageW, 1)).toBe(-90);
    expect(angleFromPointer(left, left, pageW, 1)).toBe(-180);
  });

  it('is safe with a zero-width page', () => {
    expect(angleFromPointer(10, 0, 0)).toBe(0);
  });
});

describe('shouldCommit', () => {
  it('commits a forward drag past halfway', () => {
    expect(progress(-100, 'fwd')).toBe(100);
    expect(shouldCommit(-100, 0, 'fwd')).toBe(true);
    expect(shouldCommit(-80, 0, 'fwd')).toBe(false);
  });

  it('commits a backward drag past halfway', () => {
    expect(progress(-80, 'back')).toBe(100);
    expect(shouldCommit(-80, 0, 'back')).toBe(true);
    expect(shouldCommit(-100, 0, 'back')).toBe(false);
  });

  it('commits a fast flick in the flip direction even before halfway', () => {
    expect(shouldCommit(-20, -600, 'fwd')).toBe(true);
    expect(shouldCommit(-160, 600, 'back')).toBe(true);
  });

  it('does not commit a slow move before halfway', () => {
    expect(shouldCommit(-20, -400, 'fwd')).toBe(false);
  });

  it('reverts a fast flick the other way, even past halfway', () => {
    expect(shouldCommit(-120, 700, 'fwd')).toBe(false);
    expect(shouldCommit(-60, -700, 'back')).toBe(false);
  });
});

describe('lighting', () => {
  it('is zero flat and strongest upright', () => {
    for (const a of [0, -180]) {
      expect(lift(a)).toBeCloseTo(0);
      expect(shadeOpacity(a)).toBeCloseTo(0);
      expect(castShadowOpacity(a)).toBeCloseTo(0);
      expect(liftZ(a)).toBeCloseTo(0);
    }
    expect(lift(-90)).toBeCloseTo(1);
    expect(shadeOpacity(-90)).toBeCloseTo(0.35);
    expect(castShadowOpacity(-90)).toBeCloseTo(0.25);
    expect(liftZ(-90)).toBeCloseTo(20);
    expect(liftTilt(-90)).toBeCloseTo(1.5);
  });

  it('is symmetric around upright', () => {
    expect(shadeOpacity(-30)).toBeCloseTo(shadeOpacity(-150));
  });

  it('casts the shadow on the side the page is over, shrinking towards upright', () => {
    expect(castShadowSide(-30)).toBe('right');
    expect(castShadowSide(-150)).toBe('left');
    expect(castShadowReach(-10)).toBe(1);
    expect(castShadowReach(-90)).toBeCloseTo(0.12);
  });
});

describe('stackLayers', () => {
  it('follows ceil(pages / total * 6)', () => {
    expect(stackLayers(0, 14)).toBe(0);
    expect(stackLayers(1, 14)).toBe(1);
    expect(stackLayers(7, 14)).toBe(3);
    expect(stackLayers(14, 14)).toBe(6);
  });

  it('never exceeds 6 and handles an empty book', () => {
    expect(stackLayers(20, 14)).toBe(6);
    expect(stackLayers(3, 0)).toBe(0);
  });
});

describe('velocityFromSamples', () => {
  it('measures px/s over the recent window', () => {
    const samples = [
      { x: 0, t: 0 },
      { x: 100, t: 100 },
      { x: 150, t: 150 },
      { x: 200, t: 200 },
    ];
    // Last 80ms: from t=150 to t=200 → 50px in 50ms = 1000px/s
    expect(velocityFromSamples(samples)).toBeCloseTo(1000);
  });

  it('uses the previous sample when events are sparse', () => {
    const samples = [
      { x: 0, t: 0 },
      { x: -120, t: 200 },
    ];
    // Nothing else within 80ms of the last sample: 120px over 200ms = -600px/s, not 0.
    expect(velocityFromSamples(samples)).toBeCloseTo(-600);
  });

  it('is zero with fewer than two samples', () => {
    expect(velocityFromSamples([])).toBe(0);
    expect(velocityFromSamples([{ x: 5, t: 1 }])).toBe(0);
  });
});

describe('zoneAt', () => {
  it('finds the outer drag strip on each page', () => {
    expect(zoneAt('right', 0.9, 0.5).drag).toBe(true);
    expect(zoneAt('right', 0.5, 0.5).drag).toBe(false);
    expect(zoneAt('left', 0.1, 0.5).drag).toBe(true);
    expect(zoneAt('left', 0.9, 0.5).drag).toBe(false);
  });

  it('finds the bottom outer corner', () => {
    expect(zoneAt('right', 0.95, 0.95).corner).toBe(true);
    expect(zoneAt('right', 0.95, 0.2).corner).toBe(false);
    expect(zoneAt('left', 0.05, 0.95).corner).toBe(true);
  });
});
