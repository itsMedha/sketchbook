/**
 * Read motion tokens from tokens.css at runtime, so timings live in one place.
 * The parsers are pure; `readMs` / `readEase` read the live custom property on <html>.
 */

export type CubicBezier = [number, number, number, number];

export function parseMs(value: string): number | null {
  const v = value.trim();
  const ms = /^(-?[\d.]+)ms$/.exec(v);
  if (ms?.[1] !== undefined) return Number(ms[1]);
  const s = /^(-?[\d.]+)s$/.exec(v);
  if (s?.[1] !== undefined) return Number(s[1]) * 1000;
  return null;
}

export function parseCubicBezier(value: string): CubicBezier | null {
  const m = /^cubic-bezier\(\s*([^)]+)\)$/.exec(value.trim());
  if (!m?.[1]) return null;
  const parts = m[1].split(',').map((p) => Number(p.trim()));
  if (parts.length !== 4 || parts.some((p) => Number.isNaN(p))) return null;
  return parts as CubicBezier;
}

function readVar(name: string): string {
  if (typeof document === 'undefined') return '';
  return getComputedStyle(document.documentElement).getPropertyValue(name);
}

/** Fallbacks only matter where tokens.css isn't loaded (unit tests). Keep them equal to tokens.css. */
const FALLBACK_MS: Record<MsToken, number> = {
  '--flip-ms': 750,
  '--jump-gap-ms': 60,
  '--cover-ms': 1100,
  '--panel-ms': 320,
  '--float-ms': 6000,
  '--band-open-delay-ms': 250,
  '--hint-delay-ms': 2000,
  '--writeon-char-ms': 16,
  '--margin-out-ms': 150,
  '--arrow-draw-ms': 500,
  '--crossfade-ms': 200,
};
const FALLBACK_EASE: CubicBezier = [0.645, 0.045, 0.355, 1];

export type MsToken =
  | '--flip-ms'
  | '--jump-gap-ms'
  | '--cover-ms'
  | '--panel-ms'
  | '--float-ms'
  | '--band-open-delay-ms'
  | '--hint-delay-ms'
  | '--writeon-char-ms'
  | '--margin-out-ms'
  | '--arrow-draw-ms'
  | '--crossfade-ms';

export function readMs(name: MsToken): number {
  return parseMs(readVar(name)) ?? FALLBACK_MS[name];
}

export function readEase(name: '--ease-page'): CubicBezier {
  return parseCubicBezier(readVar(name)) ?? FALLBACK_EASE;
}
