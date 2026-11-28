import { animate, useMotionValue, useReducedMotion, type AnimationPlaybackControls } from 'motion/react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import type { FlipDir } from '../state/bookMachine';
import {
  angleFromPointer,
  DRAG_THRESHOLD,
  FLIP_SPRING,
  JUMP_SPEED,
  PEEK_SPRING,
  peekAngle,
  restAngle,
  shouldCommit,
  targetAngle,
  velocityFromSamples,
  zoneAt,
} from '../state/flipMath';
import { flipSound } from '../sound/soundChoice';
import { useSound } from '../sound/soundContext';
import { useBook } from '../state/useBook';
import { readEase, readMs } from '../styles/tokens';
import { useFlipActions } from './useFlipActions';

export type Side = 'left' | 'right';

interface Gesture {
  side: Side;
  pointerId: number;
  startX: number;
  startY: number;
  /** read once per gesture (no layout reads while moving) */
  spineX: number;
  pageW: number;
  inDragZone: boolean;
  dragging: boolean;
  /** moved too far for a click, but not from the drag strip */
  cancelled: boolean;
  dir: FlipDir;
  samples: { x: number; t: number }[];
}

/**
 * Drives the one leaf that is moving. A single `angle` motion value belongs to the "live" leaf: the
 * leaf mid-flip, being dragged, or peeking. Every other leaf rests at 0° / -180° without animating.
 *
 * Click / keyboard / jump flips: the reducer starts a flip, this animates it and reports FLIP_END.
 * Drags: this dispatches FLIP_START (source 'drag'), follows the pointer, then springs to commit or revert.
 */
export function useFlipController(bookRef: React.RefObject<HTMLElement | null>) {
  const { state, dispatch, leaves, mode } = useBook();
  const single = mode === 'single';
  const leafCount = leaves.length;
  const actions = useFlipActions();
  const reduced = useReducedMotion() ?? false;
  // Through a ref: toggling sound mid-flip must not restart the flip effect.
  const { play } = useSound();
  const playRef = useRef(play);
  playRef.current = play;
  const angle = useMotionValue(0);

  const [peek, setPeek] = useState<{ leaf: number; side: Side } | null>(null);
  const [dragLeaf, setDragLeaf] = useState<number | null>(null);
  const gesture = useRef<Gesture | null>(null);
  const anim = useRef<AnimationPlaybackControls | null>(null);
  const peekRef = useRef(peek);
  const stateRef = useRef(state);
  const actionsRef = useRef(actions);
  useEffect(() => {
    peekRef.current = peek;
    stateRef.current = state;
    actionsRef.current = actions;
  });

  const liveLeaf = state.flip?.leaf ?? dragLeaf ?? peek?.leaf ?? null;

  const stop = () => {
    anim.current?.stop();
    anim.current = null;
  };

  // Animate every non-drag flip the machine starts (clicks, keys, queued flips and jump steps).
  // Layout effect: the newly live leaf's start angle must be set before the browser paints.
  useLayoutEffect(() => {
    const flip = state.flip;
    if (!flip || flip.source === 'drag') return;

    const peeking = peekRef.current?.leaf === flip.leaf;
    const from = peeking ? angle.get() : restAngle(flip.dir === 'back');
    const to = targetAngle(flip.dir);
    setPeek(null);
    stop();
    angle.jump(from);
    playRef.current(flipSound(flip.leaf, flip.dir, leafCount));

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const end = () => {
      if (!cancelled) dispatch({ type: 'FLIP_END', committed: true });
    };

    if (reduced) {
      // Phase 6 turns this into a 200ms crossfade. Until then, reduced motion means no rotation.
      angle.jump(to);
      end();
      return;
    }

    const jump = flip.source === 'jump';
    // The covers are heavier: they turn over --cover-ms (PLAN.md 9.1).
    const isCover = flip.leaf === 0 || flip.leaf === leafCount - 1;
    const ms = jump ? readMs('--flip-ms') * JUMP_SPEED : readMs(isCover ? '--cover-ms' : '--flip-ms');
    const controls = animate(angle, to, {
      duration: ms / 1000,
      ease: readEase('--ease-page'),
    });
    anim.current = controls;
    void controls.then(() => {
      if (cancelled) return;
      if (jump) timer = setTimeout(end, readMs('--jump-gap-ms'));
      else end();
    });

    return () => {
      cancelled = true;
      clearTimeout(timer);
      controls.stop();
    };
  }, [state.flip, angle, dispatch, reduced, leafCount]);

  // ---- corner peek ----

  const startPeek = useCallback(
    (side: Side) => {
      const s = stateRef.current;
      if (reduced || s.flip || gesture.current) return;
      const a = actionsRef.current;
      if (!s.bandOff || (side === 'right' ? !a.canNext : !a.canPrev)) return;
      const leaf = side === 'right' ? s.spread : s.spread - 1;
      if (peekRef.current?.leaf === leaf) return;
      stop();
      angle.jump(restAngle(side === 'left'));
      peekRef.current = { leaf, side };
      setPeek({ leaf, side });
      anim.current = animate(angle, peekAngle(side), PEEK_SPRING);
    },
    [angle, reduced],
  );

  const endPeek = useCallback(() => {
    const current = peekRef.current;
    if (!current || stateRef.current.flip) return;
    stop();
    const controls = animate(angle, restAngle(current.side === 'left'), PEEK_SPRING);
    anim.current = controls;
    void controls.then(() => {
      if (peekRef.current === current) {
        peekRef.current = null;
        setPeek(null);
      }
    });
  }, [angle]);

  // ---- pointer: click zones, drag strips, corners ----

  const onPointerDown = (side: Side) => (e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0 || !e.isPrimary) return;
    const book = bookRef.current?.getBoundingClientRect();
    const zone = e.currentTarget.getBoundingClientRect();
    // Single-page mode: swipe from anywhere on the page. Otherwise only the outer strip drags.
    // Without layout (zero-size zone) a press can still be a click, just never a drag.
    const drag =
      zone.width > 0 &&
      (single ||
        zoneAt(side, (e.clientX - zone.left) / zone.width, (e.clientY - zone.top) / zone.height).drag);
    gesture.current = {
      side,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      // The hinge: the spine (spread), or the page's left edge (single page).
      spineX: book ? (single ? book.left : book.left + book.width / 2) : 0,
      pageW: book ? (single ? book.width : book.width / 2) : 0,
      inDragZone: drag,
      dragging: false,
      cancelled: false,
      dir: side === 'right' ? 'fwd' : 'back',
      samples: [{ x: e.clientX, t: e.timeStamp }],
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (side: Side) => (e: PointerEvent<HTMLElement>) => {
    const g = gesture.current;
    if (!g) {
      // Hover: peek when the pointer is over the bottom outer corner (two-page mode, mouse only).
      if (e.pointerType !== 'mouse' || single) return;
      const zone = e.currentTarget.getBoundingClientRect();
      const { corner } = zoneAt(
        side,
        (e.clientX - zone.left) / zone.width,
        (e.clientY - zone.top) / zone.height,
      );
      if (corner) startPeek(side);
      else if (peekRef.current) endPeek();
      return;
    }
    if (e.pointerId !== g.pointerId) return;
    g.samples.push({ x: e.clientX, t: e.timeStamp });
    if (g.samples.length > 12) g.samples.shift();

    if (!g.dragging && !g.cancelled) {
      const dx = e.clientX - g.startX;
      const dy = e.clientY - g.startY;
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      // A mostly vertical move is someone scrolling the page, not turning it.
      if (Math.abs(dy) > Math.abs(dx)) {
        g.cancelled = true;
        return;
      }
      // Single page: the swipe's direction decides (left = forward), wherever it started.
      if (single) g.dir = dx < 0 ? 'fwd' : 'back';
      const s = stateRef.current;
      const a = actionsRef.current;
      const allowed = g.dir === 'fwd' ? a.canNext : a.canPrev;
      if (!g.inDragZone || s.flip || !s.bandOff || !allowed) {
        g.cancelled = true;
        return;
      }
      // The press becomes a drag: take over from any peek and start the flip.
      g.dragging = true;
      stop();
      const leaf = g.dir === 'fwd' ? s.spread : s.spread - 1;
      if (peekRef.current?.leaf !== leaf) angle.jump(restAngle(g.dir === 'back'));
      peekRef.current = null;
      setPeek(null);
      setDragLeaf(leaf);
      dispatch({ type: 'FLIP_START', dir: g.dir, source: 'drag' });
    }
    if (g.dragging) angle.set(angleFromPointer(e.clientX, g.spineX, g.pageW, single ? 1 : 2));
  };

  const finish = (e: PointerEvent<HTMLElement>, cancelled: boolean) => {
    const g = gesture.current;
    if (!g || e.pointerId !== g.pointerId) return;
    gesture.current = null;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);

    if (!g.dragging) {
      if (!cancelled && !g.cancelled) {
        const a = actionsRef.current;
        if (g.side === 'right') a.next();
        else a.prev();
      }
      return;
    }

    const commit = !cancelled && shouldCommit(angle.get(), velocityFromSamples(g.samples), g.dir);
    const to = commit ? targetAngle(g.dir) : restAngle(g.dir === 'back');
    if (commit) {
      const s = stateRef.current;
      playRef.current(flipSound(g.dir === 'fwd' ? s.spread : s.spread - 1, g.dir, leafCount));
    }
    const done = () => {
      setDragLeaf(null);
      dispatch({ type: 'FLIP_END', committed: commit });
    };
    if (reduced) {
      angle.jump(to);
      done();
      return;
    }
    // The spring picks up the pointer's speed from the motion value.
    const controls = animate(angle, to, FLIP_SPRING);
    anim.current = controls;
    void controls.then(done);
  };

  const zoneHandlers = (side: Side) => ({
    onPointerDown: onPointerDown(side),
    onPointerMove: onPointerMove(side),
    onPointerUp: (e: PointerEvent<HTMLElement>) => finish(e, false),
    onPointerCancel: (e: PointerEvent<HTMLElement>) => finish(e, true),
    onPointerLeave: () => {
      if (!gesture.current) endPeek();
    },
  });

  return { angle, liveLeaf, zoneHandlers, ...actions };
}
