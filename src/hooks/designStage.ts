/**
 * The 1440×810 design stage (LAYOUT-v3). Everything on the desktop is laid out in stage px and scaled to
 * fit the viewport with s = min(vw / 1440, vh / 810), centred. Elements use calc(var(--s) * Npx) rather than
 * a transform: scale() wrapper, so pointer maths (drag, flip, band) needs no un-scaling.
 */
export const STAGE_W = 1440;
export const STAGE_H = 810;

export interface StageBox {
  /** scale: 1 stage px = s CSS px */
  s: number;
  /** stage size and offset in CSS px, centred in the viewport */
  width: number;
  height: number;
  left: number;
  top: number;
}

export function stageBox(viewportW: number, viewportH: number): StageBox {
  if (viewportW <= 0 || viewportH <= 0) return { s: 0, width: 0, height: 0, left: 0, top: 0 };
  const s = Math.min(viewportW / STAGE_W, viewportH / STAGE_H);
  const width = STAGE_W * s;
  const height = STAGE_H * s;
  return { s, width, height, left: (viewportW - width) / 2, top: (viewportH - height) / 2 };
}

/**
 * The book, its lace and the paper notes are drawn a little larger than LAYOUT-v3 (Medha: "the book feels
 * small"), scaled about the book's centre and dropped a little so the thumbnails and toolbar sit lower.
 * Inside that group everything still uses the LAYOUT-v3 numbers, with --s replaced by s × DESK_ZOOM.
 */
export const DESK_ZOOM = 1.1;
export const DESK_PIVOT = { x: 720, y: 330 } as const;
export const DESK_DROP = 12;

/** Where a LAYOUT-v3 point inside the zoomed group ends up, in stage px. */
export const zoomX = (x: number) => DESK_PIVOT.x + (x - DESK_PIVOT.x) * DESK_ZOOM;
export const zoomY = (y: number) => DESK_PIVOT.y + (y - DESK_PIVOT.y) * DESK_ZOOM + DESK_DROP;

/** The zoomed group's scale and its offset from the stage's top-left, in CSS px. */
export function deskZoom(s: number): { s: number; left: number; top: number } {
  return { s: s * DESK_ZOOM, left: zoomX(0) * s, top: zoomY(0) * s };
}
