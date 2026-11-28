import { useSpring, type MotionValue } from 'motion/react';
import { useEffect } from 'react';

/** Max tilt towards the pointer, in degrees (PLAN.md 9.1). */
export const MAX_TILT = 4;
const TILT_SPRING = { stiffness: 120, damping: 18 };

/** Tilt for a pointer at (px, py) relative to the viewport centre, clamped to ±MAX_TILT. Pure. */
export function tiltFor(px: number, py: number, width: number, height: number) {
  if (width <= 0 || height <= 0) return { x: 0, y: 0 };
  const nx = Math.max(-1, Math.min(1, (px - width / 2) / (width / 2)));
  const ny = Math.max(-1, Math.min(1, (py - height / 2) / (height / 2)));
  // Pointer to the right turns the book's face right (rotateY +), pointer above tips its top back (rotateX +).
  return { x: -ny * MAX_TILT, y: nx * MAX_TILT };
}

/**
 * rotateX / rotateY motion values that lean towards the pointer while `enabled`, and settle flat
 * otherwise. Mouse only: no tilt on touch.
 */
export function usePointerTilt(enabled: boolean): {
  rotateX: MotionValue<number>;
  rotateY: MotionValue<number>;
} {
  const rotateX = useSpring(0, TILT_SPRING);
  const rotateY = useSpring(0, TILT_SPRING);

  useEffect(() => {
    if (!enabled) {
      rotateX.set(0);
      rotateY.set(0);
      return;
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const t = tiltFor(e.clientX, e.clientY, window.innerWidth, window.innerHeight);
      rotateX.set(t.x);
      rotateY.set(t.y);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [enabled, rotateX, rotateY]);

  return { rotateX, rotateY };
}
