import { describe, expect, it } from 'vitest';
import { MAX_TILT, tiltFor } from './usePointerTilt';

describe('tiltFor', () => {
  it('is flat with the pointer in the middle', () => {
    const t = tiltFor(500, 400, 1000, 800);
    expect(t.x).toBeCloseTo(0);
    expect(t.y).toBeCloseTo(0);
  });

  it('leans up to 4deg towards the corners', () => {
    expect(tiltFor(1000, 0, 1000, 800)).toEqual({ x: MAX_TILT, y: MAX_TILT });
    expect(tiltFor(0, 800, 1000, 800)).toEqual({ x: -MAX_TILT, y: -MAX_TILT });
  });

  it('clamps outside the viewport and handles a zero viewport', () => {
    expect(tiltFor(5000, 400, 1000, 800).y).toBe(MAX_TILT);
    expect(tiltFor(10, 10, 0, 0)).toEqual({ x: 0, y: 0 });
  });
});
