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
