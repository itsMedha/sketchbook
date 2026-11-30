/** Pure maths for the elastic band on the closed cover (PLAN.md 9.1). */

/** Released further than this (px, either way) → the band snaps off. */
export const BAND_SNAP_DISTANCE = 70;
/** Where the band sits across the cover, as a fraction of the page width (phones). */
export const BAND_POSITION = 0.78;
/**
 * Layout v3 (desktop): the band's centre sits at 83% of the 300-wide cover, which overhangs the 289-wide page
 * by 5.5 stage px on each side and 10.5 above and below (LAYOUT-v3 → Closed state).
 */
export const BAND_POSITION_V3 = 0.83;
export const COVER_V3 = { width: 300, height: 459, overhangX: 5.5, overhangY: 10.5 } as const;
/** v3 band: 13 stage px wide, four faint ribs, wrapping 6 stage px past the cover. */
export const BAND_V3 = { width: 13, wrap: 6, ribs: [-3.9, -1.3, 1.3, 3.9], ribColor: '#0b2a26' } as const;
/** How much of the pointer's travel the band follows (rubbery resistance). */
export const BAND_ELASTIC = 0.65;
/** Released short: springs back with a wobble. */
export const BAND_SPRING_BACK = { type: 'spring', stiffness: 600, damping: 12 } as const;
/** Where the band starts when it is put back on (px at the desk scale, deg), before springing into place. */
export const BAND_PUT_ON = { x: 70, rotate: 8 } as const;
/** Snapped: flies off fast. */
export const BAND_SNAP_SPRING = { type: 'spring', stiffness: 380, damping: 30 } as const;
export const BAND_FLY_X = 300;
export const BAND_FLY_ROTATE = 25;

export function shouldSnap(offsetX: number): boolean {
  return Math.abs(offsetX) > BAND_SNAP_DISTANCE;
}

/** The band flies off the way it was pulled; a keyboard or click removal goes right. */
export function flyAway(offsetX: number): { x: number; rotate: number } {
  const dir = offsetX < 0 ? -1 : 1;
  return { x: dir * BAND_FLY_X, rotate: dir * BAND_FLY_ROTATE };
}

/** Stretch while pulled: up to +6% taller at 150px. */
export function bandStretch(offsetX: number): number {
  return 1 + (Math.min(Math.abs(offsetX), 150) / 150) * 0.06;
}

/**
 * The band's ends are held by the book's edges, so they lag behind the pull: in the band's own
 * (translated) coordinates they sit this far back towards where they started.
 */
export function bandEndLag(offsetX: number): number {
  return offsetX * 0.75;
}

/**
 * SVG path for the band: a quadratic curve from top to bottom. The ends sit `lag` behind `cx`; the
 * control point sits the same distance ahead, so the curve's middle stays under the pointer at `cx`.
 */
export function bandPath(cx: number, height: number, lag: number): string {
  return `M ${cx - lag} 0 Q ${cx + lag} ${height / 2} ${cx - lag} ${height}`;
}
