import { describe, expect, it } from 'vitest';
import {
  DESK_DROP,
  DESK_PIVOT,
  DESK_ZOOM,
  STAGE_H,
  STAGE_W,
  deskZoom,
  stageBox,
  zoomX,
  zoomY,
} from './designStage';

describe('stageBox', () => {
  it('is 1:1 at the design size', () => {
    expect(stageBox(1440, 810)).toEqual({ s: 1, width: 1440, height: 810, left: 0, top: 0 });
  });

  it('scales up to fill a bigger 16:9 screen', () => {
    const b = stageBox(1920, 1080);
    expect(b.s).toBeCloseTo(4 / 3);
    expect(b.width).toBeCloseTo(1920);
    expect(b.height).toBeCloseTo(1080);
  });

  it('fits by height on a wider-than-16:9 screen and centres horizontally', () => {
    const b = stageBox(2000, 810);
    expect(b.s).toBe(1);
    expect(b.left).toBe(280);
    expect(b.top).toBe(0);
  });

  it('fits by width on a taller-than-16:9 screen and centres vertically', () => {
    const b = stageBox(1440, 900);
    expect(b.s).toBe(1);
    expect(b.top).toBe(45);
    expect(b.left).toBe(0);
  });

  it('fits by width on a narrower screen and centres vertically', () => {
    const b = stageBox(1100, 760);
    // min(1100/1440, 760/810) = 0.7639
    expect(b.s).toBeCloseTo(1100 / STAGE_W);
    expect(b.height).toBeCloseTo((STAGE_H * 1100) / STAGE_W);
    expect(b.left).toBeCloseTo(0);
    expect(b.top).toBeGreaterThan(0);
  });

  it('is safe with an empty viewport', () => {
    expect(stageBox(0, 0).s).toBe(0);
  });
});

describe('deskZoom', () => {
  it('keeps the pivot where it was (plus the drop) and scales around it', () => {
    expect(zoomX(DESK_PIVOT.x)).toBe(DESK_PIVOT.x);
    expect(zoomY(DESK_PIVOT.y)).toBe(DESK_PIVOT.y + DESK_DROP);
    expect(zoomX(DESK_PIVOT.x + 100) - DESK_PIVOT.x).toBeCloseTo(100 * DESK_ZOOM);
  });

  it('places the group so a v3 point lands on its zoomed spot', () => {
    const s = 0.8;
    const z = deskZoom(s);
    expect(z.s).toBeCloseTo(s * DESK_ZOOM);
    // a point at v3 (x, y) inside the group sits at left + x * z.s, which is zoomX(x) * s
    expect(z.left + 431.5 * z.s).toBeCloseTo(zoomX(431.5) * s);
    expect(z.top + 111.5 * z.s).toBeCloseTo(zoomY(111.5) * s);
  });
});
