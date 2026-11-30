import { describe, expect, it } from 'vitest';
import {
  type Action,
  type BookState,
  MAX_JUMP_FLIPS,
  bookReducer,
  createBookState,
  flipTarget,
  jumpPath,
} from './bookMachine';

const OPEN_COUNT = 10; // views 1..10 open, 11 = closed back

const run = (state: BookState, ...actions: Action[]) => actions.reduce(bookReducer, state);
const end: Action = { type: 'FLIP_END', committed: true };
const revert: Action = { type: 'FLIP_END', committed: false };
const fwd: Action = { type: 'FLIP_START', dir: 'fwd', source: 'click' };
const back: Action = { type: 'FLIP_START', dir: 'back', source: 'click' };
const dragFwd: Action = { type: 'FLIP_START', dir: 'fwd', source: 'drag' };

const openAt = (view: number) => createBookState(OPEN_COUNT, view);

/** Finish every running/queued flip and return the settled state plus how many flips ran. */
function settle(state: BookState): { state: BookState; flips: number } {
  let flips = 0;
  while (state.flip) {
    state = bookReducer(state, end);
    flips++;
    if (flips > 100) throw new Error('did not settle');
  }
  return { state, flips };
}

describe('createBookState', () => {
  it('starts closed with the band on', () => {
    expect(createBookState(OPEN_COUNT)).toEqual({
      status: 'closed',
      bandOff: false,
      bandBack: false,
      spread: 0,
      flip: null,
      queue: [],
      queueSource: 'click',
      openCount: OPEN_COUNT,
    });
  });

  it('deep links open with the band off', () => {
    expect(openAt(5)).toMatchObject({ status: 'open', bandOff: true, spread: 5 });
    expect(openAt(99).spread).toBe(OPEN_COUNT + 1);
    expect(openAt(OPEN_COUNT + 1).status).toBe('locked-open');
  });
});

describe('band and cover', () => {
  it('nothing can flip, open or jump while the band is on', () => {
    const closed = createBookState(OPEN_COUNT);
    expect(run(closed, fwd)).toBe(closed);
    expect(run(closed, dragFwd)).toBe(closed);
    expect(run(closed, { type: 'OPEN' })).toBe(closed);
    expect(run(closed, { type: 'JUMP', to: 4 })).toBe(closed);
  });

  it('BAND_REMOVED → locked-open, then OPEN flips the cover open', () => {
    const unlocked = run(createBookState(OPEN_COUNT), { type: 'BAND_REMOVED' });
    expect(unlocked).toMatchObject({ status: 'locked-open', bandOff: true, spread: 0 });
    expect(run(unlocked, { type: 'BAND_REMOVED' })).toBe(unlocked);

    const opening = run(unlocked, { type: 'OPEN' });
    expect(opening).toMatchObject({ status: 'opening', flip: { leaf: 0, dir: 'fwd', source: 'click' } });
    expect(run(opening, end)).toMatchObject({ status: 'open', spread: 1, flip: null });
  });

  it('BAND_RESTORED puts the band back on the front cover: shut again until it is pulled off', () => {
    const off = run(createBookState(OPEN_COUNT), { type: 'BAND_REMOVED' });
    const on = run(off, { type: 'BAND_RESTORED' });
    expect(on).toEqual({ ...createBookState(OPEN_COUNT), bandBack: true });
    // shut: nothing flips, opens or jumps until the band comes off again
    expect(run(on, { type: 'FLIP_START', dir: 'fwd', source: 'click' })).toBe(on);
    expect(run(on, { type: 'OPEN' })).toBe(on);
    expect(run(on, { type: 'JUMP', to: 4 })).toBe(on);
    expect(run(on, { type: 'BAND_RESTORED' })).toBe(on);
  });

  it('BAND_RESTORED is ignored anywhere but the resting front cover', () => {
    const open = createBookState(OPEN_COUNT, 3);
    expect(run(open, { type: 'BAND_RESTORED' })).toBe(open);
    const back = createBookState(OPEN_COUNT, OPEN_COUNT + 1);
    expect(run(back, { type: 'BAND_RESTORED' })).toBe(back);
    // mid-flip on the way to the cover
    const closing = run(createBookState(OPEN_COUNT, 1), { type: 'FLIP_START', dir: 'back', source: 'click' });
    expect(run(closing, { type: 'BAND_RESTORED' })).toBe(closing);
  });

  it('OPEN from the closed back cover flips the back cover open', () => {
    const atBack = openAt(OPEN_COUNT + 1);
    const opening = run(atBack, { type: 'OPEN' });
    expect(opening).toMatchObject({ status: 'opening', flip: { leaf: OPEN_COUNT, dir: 'back' } });
    expect(run(opening, end)).toMatchObject({ status: 'open', spread: OPEN_COUNT });
  });

  it('OPEN is ignored unless the book is shut with the band off', () => {
    const open = openAt(3);
    expect(run(open, { type: 'OPEN' })).toBe(open);
  });

  it('CLOSE skips to view 1 and animates only the cover', () => {
    const closing = run(openAt(7), { type: 'CLOSE' });
    expect(closing).toMatchObject({ status: 'closing', spread: 1, flip: { leaf: 0, dir: 'back' } });
    expect(run(closing, end)).toMatchObject({ status: 'locked-open', spread: 0, bandOff: true });
  });

  it('CLOSE is ignored while flipping or already shut', () => {
    const flipping = run(openAt(3), fwd);
    expect(run(flipping, { type: 'CLOSE' })).toBe(flipping);
    const shut = openAt(0);
    expect(run(shut, { type: 'CLOSE' })).toBe(shut);
  });
});

describe('flipping', () => {
  it('flips forward: turns the leaf at the current view', () => {
    const s = run(openAt(3), fwd);
    expect(s).toMatchObject({ status: 'open', spread: 3, flip: { leaf: 3, dir: 'fwd', source: 'click' } });
    expect(flipTarget(s)).toBe(4);
    expect(run(s, end)).toMatchObject({ spread: 4, flip: null, status: 'open' });
  });

  it('flips back: turns the leaf before the current view', () => {
    const s = run(openAt(3), back);
    expect(s.flip).toEqual({ leaf: 2, dir: 'back', source: 'click' });
    expect(run(s, end).spread).toBe(2);
  });

  it('flipping back from view 1 closes the book onto the front cover', () => {
    const s = run(openAt(1), back);
    expect(s).toMatchObject({ status: 'closing', flip: { leaf: 0, dir: 'back' } });
    expect(run(s, end)).toMatchObject({ status: 'locked-open', spread: 0 });
  });

  it('flipping forward from the last open view closes onto the back cover', () => {
    const s = run(openAt(OPEN_COUNT), fwd);
    expect(s).toMatchObject({ status: 'closing', flip: { leaf: OPEN_COUNT, dir: 'fwd' } });
    expect(run(s, end)).toMatchObject({ status: 'locked-open', spread: OPEN_COUNT + 1 });
  });

  it('flipping forward from the closed front cover opens it (same as OPEN)', () => {
    const s = run(openAt(0), fwd);
    expect(s).toMatchObject({ status: 'opening', flip: { leaf: 0, dir: 'fwd' } });
  });

  it('cannot flip past either cover', () => {
    const front = openAt(0);
    expect(run(front, back)).toBe(front);
    const backCover = openAt(OPEN_COUNT + 1);
    expect(run(backCover, fwd)).toBe(backCover);
  });

  it('a reverted drag leaves the view unchanged', () => {
    const s = run(openAt(4), dragFwd, revert);
    expect(s).toMatchObject({ spread: 4, flip: null, status: 'open', queue: [] });
  });

  it('a reverted cover drag returns to locked-open', () => {
    expect(run(openAt(1), { type: 'FLIP_START', dir: 'back', source: 'drag' }, revert)).toMatchObject({
      spread: 1,
      status: 'open',
    });
    expect(run(openAt(0), dragFwd, revert)).toMatchObject({ spread: 0, status: 'locked-open' });
  });

  it('FLIP_END without a running flip is ignored', () => {
    const s = openAt(2);
    expect(run(s, end)).toBe(s);
  });
});

describe('queued flips', () => {
  it('queues exactly one click flip while a flip runs', () => {
    const s = run(openAt(3), fwd, fwd);
    expect(s.queue).toEqual([5]);
    // a third click is dropped
    expect(run(s, fwd)).toBe(s);
    const afterFirst = run(s, end);
    expect(afterFirst).toMatchObject({
      spread: 4,
      flip: { leaf: 4, dir: 'fwd', source: 'click' },
      queue: [],
    });
    expect(run(afterFirst, end)).toMatchObject({ spread: 5, flip: null });
  });

  it('a queued flip can reverse direction', () => {
    const s = run(openAt(3), fwd, back);
    expect(s.queue).toEqual([3]);
    expect(settle(s).state.spread).toBe(3);
  });

  it('ignores drag input while a flip runs', () => {
    const s = run(openAt(3), fwd);
    expect(run(s, dragFwd)).toBe(s);
  });

  it('does not queue past a cover', () => {
    const s = run(openAt(OPEN_COUNT), fwd);
    expect(run(s, fwd)).toBe(s);
  });

  it('a reverted flip drops the queue', () => {
    const s = run(openAt(3), fwd, fwd, revert);
    expect(s).toMatchObject({ spread: 3, flip: null, queue: [] });
  });
});

describe('jumps', () => {
  it('jumpPath lists each step for short jumps', () => {
    expect(jumpPath(2, 5)).toEqual([3, 4, 5]);
    expect(jumpPath(5, 2)).toEqual([4, 3, 2]);
    expect(jumpPath(4, 4)).toEqual([]);
  });

  it(`jumpPath animates only the last ${MAX_JUMP_FLIPS} views of a far jump`, () => {
    expect(jumpPath(1, 20)).toEqual([15, 16, 17, 18, 19, 20]);
    expect(jumpPath(20, 1)).toEqual([6, 5, 4, 3, 2, 1]);
  });

  it('a short jump flips one leaf at a time with source "jump"', () => {
    const s = run(openAt(2), { type: 'JUMP', to: 5 });
    expect(s).toMatchObject({ spread: 2, flip: { leaf: 2, dir: 'fwd', source: 'jump' }, queue: [4, 5] });
    const { state, flips } = settle(s);
    expect(flips).toBe(3);
    expect(state).toMatchObject({ spread: 5, status: 'open', queue: [] });
  });

  it('a far jump skips ahead then runs at most MAX_JUMP_FLIPS flips', () => {
    const big = createBookState(30, 1);
    const s = run(big, { type: 'JUMP', to: 25 });
    expect(s.spread).toBe(19);
    expect(s.flip).toEqual({ leaf: 19, dir: 'fwd', source: 'jump' });
    const { state, flips } = settle(s);
    expect(flips).toBe(MAX_JUMP_FLIPS);
    expect(state.spread).toBe(25);
  });

  it('a far backward jump works the same way', () => {
    const big = createBookState(30, 28);
    const { state, flips } = settle(run(big, { type: 'JUMP', to: 2 }));
    expect(flips).toBe(MAX_JUMP_FLIPS);
    expect(state.spread).toBe(2);
  });

  it('jumping to the current view does nothing', () => {
    const s = openAt(4);
    expect(run(s, { type: 'JUMP', to: 4 })).toBe(s);
  });

  it('a jump is clamped to the covers, and jumping home closes the book', () => {
    const { state } = settle(run(openAt(3), { type: 'JUMP', to: -5 }));
    expect(state).toMatchObject({ spread: 0, status: 'locked-open' });
    const toEnd = settle(run(openAt(3), { type: 'JUMP', to: 999 })).state;
    expect(toEnd).toMatchObject({ spread: OPEN_COUNT + 1, status: 'locked-open' });
  });

  it('a jump during a flip replaces the queue and continues from the flip target', () => {
    const s = run(openAt(3), fwd, { type: 'JUMP', to: 7 });
    expect(s.flip).toMatchObject({ leaf: 3, dir: 'fwd' });
    expect(s.queue).toEqual([5, 6, 7]);
    const afterFirst = run(s, end);
    expect(afterFirst.flip?.source).toBe('jump');
    expect(settle(afterFirst).state.spread).toBe(7);
  });

  it('a jump during a flip can skip ahead when far', () => {
    const big = createBookState(30, 3);
    const s = run(big, fwd, { type: 'JUMP', to: 20 });
    expect(s.queue).toEqual([15, 16, 17, 18, 19, 20]);
    const next = run(s, end);
    expect(next).toMatchObject({ spread: 14, flip: { leaf: 14, dir: 'fwd' } });
    expect(settle(next).state.spread).toBe(20);
  });
});

describe('GOTO (instant jump)', () => {
  it('lands on the view at once, with no flip', () => {
    const s = run(openAt(2), { type: 'GOTO', to: 8 });
    expect(s.spread).toBe(8);
    expect(s.flip).toBeNull();
    expect(s.status).toBe('open');
  });

  it('cancels a running flip and its queue', () => {
    const s = run(openAt(2), fwd, fwd, { type: 'GOTO', to: 6 });
    expect(s.spread).toBe(6);
    expect(s.flip).toBeNull();
    expect(s.queue).toEqual([]);
  });

  it('takes the band off and can land on either cover', () => {
    const closed = createBookState(OPEN_COUNT);
    const s = run(closed, { type: 'GOTO', to: 4 });
    expect(s.bandOff).toBe(true);
    expect(s.spread).toBe(4);
    expect(run(openAt(3), { type: 'GOTO', to: 0 }).status).toBe('locked-open');
    expect(run(openAt(3), { type: 'GOTO', to: 99 }).spread).toBe(OPEN_COUNT + 1);
  });
});
