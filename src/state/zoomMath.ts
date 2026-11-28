/**
 * Pure maths for the lightbox (PLAN.md 9.9). The content is centred in the viewport and transformed by
 * `translate(x, y) scale(s)` around its centre. All coordinates are relative to the viewport centre.
 */

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 4;
export const DOUBLE_CLICK_ZOOM = 2.5;

export interface View {
  scale: number;
  x: number;
  y: number;
}

export const IDENTITY: View = { scale: 1, x: 0, y: 0 };

export function clampScale(scale: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, scale));
}

/**
 * Keep the content covering what it can: it may not be dragged further than the amount it overflows the
 * viewport on each axis. At 1x (content fits) it stays centred.
 */
export function clampPan(
  view: View,
  content: { width: number; height: number },
  viewport: { width: number; height: number },
): View {
  const maxX = Math.max(0, (content.width * view.scale - viewport.width) / 2);
  const maxY = Math.max(0, (content.height * view.scale - viewport.height) / 2);
  return {
    scale: view.scale,
    // `|| 0` folds -0 into 0
    x: Math.min(maxX, Math.max(-maxX, view.x)) || 0,
    y: Math.min(maxY, Math.max(-maxY, view.y)) || 0,
  };
}

/** Zoom to `nextScale` keeping the point under `focal` (relative to viewport centre) fixed on screen. */
export function zoomAt(view: View, nextScale: number, focal: { x: number; y: number }): View {
  const scale = clampScale(nextScale);
  const k = scale / view.scale;
  return { scale, x: focal.x - (focal.x - view.x) * k, y: focal.y - (focal.y - view.y) * k };
}

/** Wheel delta → zoom factor. Smooth for trackpads (small deltas) and mice (±100). */
export function wheelFactor(deltaY: number): number {
  return Math.exp(-deltaY * 0.0025);
}

/** Double-click: zoom in to 2.5x at the point, or back out to 1x if already zoomed. */
export function toggleZoom(view: View, focal: { x: number; y: number }): View {
  return view.scale > 1.01 ? IDENTITY : zoomAt(view, DOUBLE_CLICK_ZOOM, focal);
}

/** The largest box with the content's aspect ratio that fits inside the viewport (minus padding). */
export function fitContain(
  aspect: number,
  viewport: { width: number; height: number },
  padding = 48,
): { width: number; height: number } {
  const w = Math.max(0, viewport.width - 2 * padding);
  const h = Math.max(0, viewport.height - 2 * padding);
  return w / h > aspect ? { width: h * aspect, height: h } : { width: w, height: w / aspect };
}
