/**
 * Hash routes (PLAN.md 9.10): `#/` closed front cover, `#/p/:n` open at spread n (1-based), `#/end` the
 * back cover. Views are the book machine's: 0 front, 1..openCount open, openCount + 1 back.
 */

/** The view a hash points at, or null when it isn't one of ours. Out-of-range spreads are clamped. */
export function parseHash(hash: string, openCount: number): number | null {
  const h = hash.replace(/^#/, '');
  if (h === '' || h === '/') return 0;
  if (h === '/end') return openCount + 1;
  const m = /^\/p\/(\d+)\/?$/.exec(h);
  if (!m?.[1]) return null;
  const n = Number(m[1]);
  return Math.min(Math.max(n, 1), openCount);
}

export function formatHash(view: number, openCount: number): string {
  if (view <= 0) return '#/';
  if (view > openCount) return '#/end';
  return `#/p/${view}`;
}
