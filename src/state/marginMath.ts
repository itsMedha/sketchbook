/** Pure maths for the living margins (PLAN.md 9.4): write-on timing and hand-drawn arrows. */

export interface WriteOnSlot {
  /** ms after the flip settles that this note starts writing */
  start: number;
  /** ms when its last character has started */
  end: number;
}

/**
 * One note finishes before the next starts. Each character starts `charMs` after the previous one,
 * and the next note starts once the previous note's last character has started plus `gapMs`.
 */
export function writeOnSchedule(lengths: number[], charMs: number, gapMs = 0): WriteOnSlot[] {
  const slots: WriteOnSlot[] = [];
  let t = 0;
  for (const len of lengths) {
    const end = t + Math.max(0, len - 1) * charMs;
    slots.push({ start: t, end });
    t = end + charMs + gapMs;
  }
  return slots;
}

/** When the whole write-on is done: the last character's start plus its own fade. */
export function writeOnTotal(slots: WriteOnSlot[], charFadeMs: number): number {
  const last = slots.at(-1);
  return last ? last.end + charFadeMs : 0;
}

/** Small deterministic PRNG (mulberry32), seeded from a string, so an arrow keeps its shape. */
export function seededRandom(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Point {
  x: number;
  y: number;
}

/** Where an arrow points: (x%, y%) of the left or right page of the open book's rect. */
export function pageTarget(
  book: { left: number; top: number; width: number; height: number },
  side: 'left' | 'right',
  xPct: number,
  yPct: number,
): Point {
  const pageW = book.width / 2;
  return {
    x: book.left + (side === 'right' ? pageW : 0) + (xPct / 100) * pageW,
    y: book.top + (yPct / 100) * book.height,
  };
}

export interface ArrowShape {
  /** SVG path for the shaft: a quadratic curve that ends exactly on the target */
  shaft: string;
  /** SVG path for the two strokes of the tip */
  head: string;
  tip: Point;
}

/**
 * A hand-drawn-looking arrow from `from` to `to`: a quadratic curve that bows a little (upwards, like a
 * casual pen stroke) with seeded jitter in its bow and start, ending exactly on `to`.
 */
export function arrowShape(from: Point, to: Point, seed: string): ArrowShape {
  const rand = seededRandom(seed);
  const jitter = (n: number) => (rand() * 2 - 1) * n;

  const start = { x: from.x + jitter(2), y: from.y + jitter(2) };
  const dx = to.x - start.x;
  const dy = to.y - start.y;
  const len = Math.hypot(dx, dy) || 1;
  // Perpendicular, pointing "up" on screen whichever way the arrow runs (a casual pen stroke bows up).
  const up = dx >= 0 ? 1 : -1;
  const nx = (up * dy) / len;
  const ny = (-up * dx) / len;
  const bow = len * (0.16 + jitter(0.05));
  const along = 0.45 + jitter(0.08);
  const ctrl = { x: start.x + dx * along + nx * bow, y: start.y + dy * along + ny * bow };

  // Tip: two short strokes either side of the curve's direction at the end (control → target).
  const tx = to.x - ctrl.x;
  const ty = to.y - ctrl.y;
  const tl = Math.hypot(tx, ty) || 1;
  const ux = tx / tl;
  const uy = ty / tl;
  const size = 9 + jitter(1.5);
  const spread = (26 + jitter(4)) * (Math.PI / 180);
  const wing = (s: number) => ({
    x: to.x - size * (ux * Math.cos(s) - uy * Math.sin(s)),
    y: to.y - size * (uy * Math.cos(s) + ux * Math.sin(s)),
  });
  const a = wing(spread);
  const b = wing(-spread);

  const r = (n: number) => Math.round(n * 10) / 10;
  return {
    shaft: `M ${r(start.x)} ${r(start.y)} Q ${r(ctrl.x)} ${r(ctrl.y)} ${r(to.x)} ${r(to.y)}`,
    head: `M ${r(a.x)} ${r(a.y)} L ${r(to.x)} ${r(to.y)} L ${r(b.x)} ${r(b.y)}`,
    tip: to,
  };
}
