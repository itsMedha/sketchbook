import { describe, expect, it } from 'vitest';
import {
  IDENTITY,
  MAX_ZOOM,
  clampPan,
  clampScale,
  fitContain,
  toggleZoom,
  wheelFactor,
  zoomAt,
} from './zoomMath';

describe('clampScale', () => {
  it('keeps zoom between 1x and 4x', () => {
    expect(clampScale(0.5)).toBe(1);
    expect(clampScale(2)).toBe(2);
    expect(clampScale(9)).toBe(MAX_ZOOM);
  });
});

describe('zoomAt', () => {
  it('keeps the focal point fixed', () => {
    const focal = { x: 100, y: -50 };
    const v = zoomAt(IDENTITY, 2, focal);
    // A content point at `focal` before zooming: (focal - t) / s stays the same.
    expect((focal.x - v.x) / v.scale).toBeCloseTo(focal.x);
    expect((focal.y - v.y) / v.scale).toBeCloseTo(focal.y);
  });

  it('zooming about the centre does not pan', () => {
    expect(zoomAt(IDENTITY, 3, { x: 0, y: 0 })).toEqual({ scale: 3, x: 0, y: 0 });
  });

  it('clamps the scale', () => {
    expect(zoomAt(IDENTITY, 10, { x: 0, y: 0 }).scale).toBe(MAX_ZOOM);
  });
});

describe('clampPan', () => {
  const content = { width: 400, height: 300 };
  const viewport = { width: 800, height: 600 };

  it('keeps fitting content centred', () => {
    expect(clampPan({ scale: 1, x: 50, y: -20 }, content, viewport)).toEqual({ scale: 1, x: 0, y: 0 });
  });

  it('lets zoomed content pan only as far as it overflows', () => {
    // 400 × 3 = 1200 wide in an 800 viewport → 200 either way.
    expect(clampPan({ scale: 3, x: 500, y: 0 }, content, viewport).x).toBe(200);
    expect(clampPan({ scale: 3, x: -500, y: 0 }, content, viewport).x).toBe(-200);
    expect(clampPan({ scale: 3, x: 0, y: 999 }, content, viewport).y).toBe(150);
  });
});

describe('wheel and double-click', () => {
  it('scrolling up zooms in, down zooms out', () => {
    expect(wheelFactor(-100)).toBeGreaterThan(1);
    expect(wheelFactor(100)).toBeLessThan(1);
    expect(wheelFactor(0)).toBe(1);
  });

  it('double-click toggles between 1x and 2.5x', () => {
    const zoomed = toggleZoom(IDENTITY, { x: 0, y: 0 });
    expect(zoomed.scale).toBe(2.5);
    expect(toggleZoom(zoomed, { x: 0, y: 0 })).toEqual(IDENTITY);
  });
});

describe('fitContain', () => {
  it('fits a tall page by height and a wide spread by width', () => {
    expect(fitContain(0.5, { width: 1000, height: 600 }, 0)).toEqual({ width: 300, height: 600 });
    expect(fitContain(2, { width: 1000, height: 600 }, 0)).toEqual({ width: 1000, height: 500 });
  });
});
