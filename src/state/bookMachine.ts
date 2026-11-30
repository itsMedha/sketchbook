/**
 * The book's state machine. Pure: no timers, no DOM. The UI animates a flip and reports back with
 * FLIP_END; this reducer only decides what is allowed and where the book ends up.
 *
 * `spread` is the view index = number of turned leaves:
 *   0 = closed front, 1..openCount = open views, openCount + 1 = closed back.
 * While a flip runs, `spread` is still the view the flip started from.
 */

export type Status =
  'closed' | 'unlocking' | 'locked-open' /* band off, cover shut */ | 'opening' | 'open' | 'closing';
export type FlipDir = 'fwd' | 'back';
export type FlipSource = 'click' | 'drag' | 'jump';

export interface Flip {
  leaf: number;
  dir: FlipDir;
  source: FlipSource;
}

export interface BookState {
  status: Status;
  bandOff: boolean;
  /** the band was put back on by hand (BAND_RESTORED), so it plays its put-on animation when it appears */
  bandBack: boolean;
  spread: number;
  flip: null | Flip;
  /** target views still to visit, in order (queued click flip, or the tail of a jump) */
  queue: number[];
  /** how queued flips animate: 'jump' flips run faster */
  queueSource: 'click' | 'jump';
  /** number of open views; the closed back cover is openCount + 1 */
  openCount: number;
}

export type Action =
  | { type: 'BAND_REMOVED' }
  /** Back on the front cover: put the band back on, so the book is shut again until it's pulled off. */
  | { type: 'BAND_RESTORED' }
  | { type: 'OPEN' }
  | { type: 'CLOSE' }
  | { type: 'FLIP_START'; dir: FlipDir; source: 'click' | 'drag' }
  | { type: 'FLIP_END'; committed: boolean }
  | { type: 'JUMP'; to: number }
  /** Instant jump with no flip sequence (the grid). Cancels any flip, takes the band off. */
  | { type: 'GOTO'; to: number };

/** A far jump animates at most this many flips; the rest are skipped instantly. */
export const MAX_JUMP_FLIPS = 6;

export function createBookState(openCount: number, at?: number): BookState {
  if (at === undefined) {
    return {
      status: 'closed',
      bandOff: false,
      bandBack: false,
      spread: 0,
      flip: null,
      queue: [],
      queueSource: 'click',
      openCount,
    };
  }
  const spread = clamp(at, 0, openCount + 1);
  return {
    status: settledStatus(spread, openCount),
    bandOff: true,
    bandBack: false,
    spread,
    flip: null,
    queue: [],
    queueSource: 'click',
    openCount,
  };
}

export function lastView(state: Pick<BookState, 'openCount'>): number {
  return state.openCount + 1;
}

/** The view the book will rest on once the running flip (if any) commits. */
export function flipTarget(state: BookState): number {
  if (!state.flip) return state.spread;
  return state.spread + (state.flip.dir === 'fwd' ? 1 : -1);
}

export function bookReducer(state: BookState, action: Action): BookState {
  switch (action.type) {
    case 'BAND_REMOVED':
      if (state.bandOff) return state;
      return { ...state, bandOff: true, bandBack: false, status: 'locked-open' };

    case 'BAND_RESTORED':
      if (!state.bandOff || state.spread !== 0 || state.flip) return state;
      return { ...state, bandOff: false, bandBack: true, status: 'closed', queue: [] };

    case 'OPEN':
      if (state.status !== 'locked-open' || state.flip) return state;
      return startFlip(state, state.spread === 0 ? 'fwd' : 'back', 'click');

    case 'CLOSE': {
      if (state.status !== 'open' || state.flip) return state;
      // Skip straight to the first view, then animate only the cover shutting.
      return startFlip({ ...state, spread: 1, queue: [] }, 'back', 'click');
    }

    case 'FLIP_START': {
      if (!state.bandOff) return state;
      if (state.flip) {
        // Only clicks/keys may queue, and only one flip ahead.
        if (action.source !== 'click' || state.queue.length > 0) return state;
        const next = flipTarget(state) + (action.dir === 'fwd' ? 1 : -1);
        if (!inRange(state, next)) return state;
        return { ...state, queue: [next], queueSource: 'click' };
      }
      return startFlip(state, action.dir, action.source);
    }

    case 'FLIP_END': {
      if (!state.flip) return state;
      if (!action.committed) {
        return { ...state, flip: null, queue: [], status: settledStatus(state.spread, state.openCount) };
      }
      const spread = flipTarget(state);
      const settled: BookState = {
        ...state,
        spread,
        flip: null,
        status: settledStatus(spread, state.openCount),
      };
      const [next, ...rest] = settled.queue;
      if (next === undefined) return settled;
      return flipToward({ ...settled, queue: rest }, next, settled.queueSource);
    }

    case 'GOTO': {
      const spread = clamp(action.to, 0, lastView(state));
      return {
        ...state,
        bandOff: true,
        spread,
        flip: null,
        queue: [],
        status: settledStatus(spread, state.openCount),
      };
    }

    case 'JUMP': {
      if (!state.bandOff) return state;
      const to = clamp(action.to, 0, lastView(state));
      const from = flipTarget(state);
      const queue = jumpPath(from, to);
      if (state.flip) return { ...state, queue, queueSource: 'jump' };
      const [first, ...rest] = queue;
      if (first === undefined) return state;
      return flipToward({ ...state, queue: rest, queueSource: 'jump' }, first, 'jump');
    }
  }
}

/** Targets for a jump: the last MAX_JUMP_FLIPS views before `to`, ending at `to`. */
export function jumpPath(from: number, to: number): number[] {
  const distance = Math.abs(to - from);
  const sign = Math.sign(to - from);
  const steps = Math.min(distance, MAX_JUMP_FLIPS);
  const path: number[] = [];
  for (let i = steps - 1; i >= 0; i--) path.push(to - sign * i);
  return path;
}

/** Flip one leaf toward `target`; if it's further than one view away, skip there instantly first. */
function flipToward(state: BookState, target: number, source: FlipSource): BookState {
  if (target === state.spread) return state;
  const dir: FlipDir = target > state.spread ? 'fwd' : 'back';
  const startFrom = target + (dir === 'fwd' ? -1 : 1);
  return startFlip({ ...state, spread: startFrom }, dir, source);
}

function startFlip(state: BookState, dir: FlipDir, source: FlipSource): BookState {
  const target = state.spread + (dir === 'fwd' ? 1 : -1);
  if (!inRange(state, target)) return state;
  const last = lastView(state);
  const leaf = dir === 'fwd' ? state.spread : state.spread - 1;
  let status: Status = 'open';
  if (target === 0 || target === last) status = 'closing';
  else if (state.spread === 0 || state.spread === last) status = 'opening';
  return { ...state, flip: { leaf, dir, source }, status };
}

function settledStatus(spread: number, openCount: number): Status {
  return spread === 0 || spread === openCount + 1 ? 'locked-open' : 'open';
}

function inRange(state: BookState, view: number): boolean {
  return view >= 0 && view <= lastView(state);
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}
