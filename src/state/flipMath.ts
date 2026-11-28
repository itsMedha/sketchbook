/**
 * Pure maths for the page flip (PLAN.md 9.2 / 9.3). Angles are in degrees: 0 = lying on the right
 * (unturned), -180 = lying on the left (turned).
 */

import type { FlipDir } from './bookMachine';

/** Drag zone: the outer part of each page, as a fraction of the page width. */
export const DRAG_ZONE = 0.18;
/** Corner peek zone: the bottom outer corner, as a fraction of page width and height. */
export const PEEK_ZONE = 0.16;
/** How far the corner lifts on hover. */
export const PEEK_ANGLE = 12;
/** Release above this horizontal speed (px/s) in the flip direction commits the flip. */
export const COMMIT_VELOCITY = 500;
/** Pointer travel (px) before a press on a page counts as a drag instead of a click. */
export const DRAG_THRESHOLD = 4;
/** Commit / revert spring after a drag, and the peek spring. Physics, not timings. */
export const FLIP_SPRING = { type: 'spring', stiffness: 120, damping: 20 } as const;
export const PEEK_SPRING = { type: 'spring', stiffness: 300, damping: 26 } as const;
/** Jump flips run at this fraction of --flip-ms. */
export const JUMP_SPEED = 0.35;

export const MAX_STACK_LAYERS = 6;

export function restAngle(turned: boolean): number {
  return turned ? -180 : 0;
}

/** The angle a flip in `dir` ends at. */
export function targetAngle(dir: FlipDir): number {
  return dir === 'fwd' ? -180 : 0;
}

/** The angle the corner peek lifts a page to: the right page lifts left, the left page lifts right. */
export function peekAngle(side: 'left' | 'right'): number {
  return side === 'right' ? -PEEK_ANGLE : -180 + PEEK_ANGLE;
}

/**
 * Drag angle from the pointer. The pointer's position across the open spread maps linearly onto the angle:
 * the right page's outer edge → 0, the left page's outer edge → -180. The same mapping works for both
 * directions, so a page grabbed on either side follows the pointer.
 * In single-page mode (`span` 1) the hinge is the page's left edge and the swipe runs across that one page.
 */
export function angleFromPointer(pointerX: number, spineX: number, pageW: number, span: 1 | 2 = 2): number {
  if (pageW <= 0) return 0;
  const t = (spineX + pageW - pointerX) / (span * pageW);
  return clamp(-180 * t, -180, 0);
}

/** How far a flip in `dir` has travelled, 0..180. */
export function progress(angle: number, dir: FlipDir): number {
  return dir === 'fwd' ? -angle : 180 + angle;
}

/**
 * Drag release: commit if the page is past halfway or flicked faster than COMMIT_VELOCITY in the flip
 * direction. A fast flick the other way always reverts, even past halfway.
 * `velocityX` is in px/s, positive = pointer moving right. A forward flip moves left.
 */
export function shouldCommit(angle: number, velocityX: number, dir: FlipDir): boolean {
  const along = dir === 'fwd' ? -velocityX : velocityX;
  if (along < -COMMIT_VELOCITY) return false;
  if (along > COMMIT_VELOCITY) return true;
  return progress(angle, dir) > 90;
}

/** 0 when the page lies flat, 1 when it stands upright. */
export function lift(angle: number): number {
  return Math.abs(Math.sin((angle * Math.PI) / 180));
}

/** Shade across a turning page (front and back mirror each other). */
export function shadeOpacity(angle: number): number {
  return lift(angle) * 0.35;
}

/** Shadow the turning page casts on the page beneath it. */
export function castShadowOpacity(angle: number): number {
  return lift(angle) * 0.25;
}

/**
 * Horizontal reach of the cast shadow from the spine, as a fraction of the page width. It follows the
 * turning page's projected edge (|cos|) plus a little spill past it, on whichever side the page is over.
 */
export function castShadowReach(angle: number): number {
  return clamp(Math.abs(Math.cos((angle * Math.PI) / 180)) + 0.12, 0, 1);
}

/** Which half of the spread the turning page is currently over. */
export function castShadowSide(angle: number): 'left' | 'right' {
  return angle > -90 ? 'right' : 'left';
}

/** Lift towards the viewer (px) and the tiny tilt (deg) that stop the page looking like a flat card. */
export function liftZ(angle: number): number {
  return lift(angle) * 20;
}

export function liftTilt(angle: number): number {
  return lift(angle) * 1.5;
}

/** PLAN.md 9.3: layers = ceil(pagesOnThatSide / totalPages * 6). */
export function stackLayers(pagesOnSide: number, totalPages: number): number {
  if (totalPages <= 0 || pagesOnSide <= 0) return 0;
  return Math.min(MAX_STACK_LAYERS, Math.ceil((pagesOnSide / totalPages) * MAX_STACK_LAYERS));
}

/** Velocity (px/s) from recent pointer samples, using the samples in the last `windowMs`. */
export function velocityFromSamples(samples: { x: number; t: number }[], windowMs = 80): number {
  const last = samples.at(-1);
  if (!last) return 0;
  let first = samples.find((s) => last.t - s.t <= windowMs) ?? last;
  // Sparse events (a busy device): measure from the previous sample rather than calling it 0.
  if (first === last && samples.length > 1) first = samples[samples.length - 2] ?? last;
  const dt = last.t - first.t;
  return dt > 0 ? ((last.x - first.x) / dt) * 1000 : 0;
}

/** Where a press on a page landed, in that page's own fractions (0..1), outer edge = 1. */
export function zoneAt(side: 'left' | 'right', fx: number, fy: number): { drag: boolean; corner: boolean } {
  const outer = side === 'right' ? fx : 1 - fx;
  const drag = outer >= 1 - DRAG_ZONE;
  return { drag, corner: outer >= 1 - PEEK_ZONE && fy >= 1 - PEEK_ZONE };
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}
