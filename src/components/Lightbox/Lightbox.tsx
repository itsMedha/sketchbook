import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { images } from '../../content/book';
import { contentSpreadAt, isDrawing, normaliseSpread } from '../../content/derive';
import type { Book, Spread } from '../../content/types';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useBook } from '../../state/useBook';
import { viewKind } from '../../state/view';
import {
  IDENTITY,
  clampPan,
  fitContain,
  toggleZoom,
  wheelFactor,
  zoomAt,
  type View,
} from '../../state/zoomMath';
import { readMs } from '../../styles/tokens';
import { useUi } from '../../ui/uiContext';
import { ToolIcon } from '../Toolbar/ToolIcon';
import styles from './Lightbox.module.css';

const BASE = import.meta.env.BASE_URL;
const VIEW_SPRING = { type: 'spring', stiffness: 260, damping: 30 } as const;
const STEP = 1.5;
const PAN_STEP = 60;

/** The current art at full size (PLAN.md 9.9). */
export function Lightbox() {
  const { overlay } = useUi();
  return <AnimatePresence>{overlay === 'lightbox' && <LightboxPanel key="lightbox" />}</AnimatePresence>;
}

/**
 * What to show: the whole wide image for full-bleed, otherwise the page(s) with drawings on them, side by
 * side (plain paper pages are left out). A single drawing drawn sideways is turned upright here only.
 */
function artFor(
  book: Book,
  spread: Spread,
): { srcs: string[]; alt: string; aspect: number; rotate: number } | null {
  if (spread.layout === 'full-bleed' && spread.image) {
    return { srcs: [spread.image.src], alt: spread.image.alt, aspect: 2 * book.aspectRatio, rotate: 0 };
  }
  const { left, right } = normaliseSpread(spread);
  const art = [left, right].filter(isDrawing);
  if (art.length === 0) return null;
  const rotate = art.length === 1 ? (art[0]?.uprightRotationDeg ?? 0) % 360 : 0;
  const quarter = rotate === 90 || rotate === 270;
  return {
    srcs: art.map((p) => p.src),
    alt: art.map((p) => p.alt).join(' / '),
    aspect: quarter ? 1 / book.aspectRatio : art.length * book.aspectRatio,
    rotate,
  };
}

function largest(name: string): string {
  const meta = images[name];
  return meta ? `${BASE}${meta.srcset.at(-1)?.src ?? ''}` : '';
}

function useViewport() {
  const [size, setSize] = useState(() => ({ width: window.innerWidth, height: window.innerHeight }));
  useEffect(() => {
    const onResize = () => setSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return size;
}

function LightboxPanel() {
  const { book, state, toSpread } = useBook();
  const { closeOverlay } = useUi();
  const reduced = useReducedMotion() ?? false;
  const panel = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const viewport = useViewport();

  const spread =
    viewKind(state.spread, state.openCount) === 'open'
      ? contentSpreadAt(book, toSpread(state.spread))
      : undefined;
  const art = spread ? artFor(book, spread) : null;
  const fit = fitContain(art?.aspect ?? 1, viewport);

  const scale = useMotionValue(1);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const view = useRef<View>(IDENTITY);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; view: View } | null>(null);
  const [zoomed, setZoomed] = useState(false);

  const apply = useCallback(
    (next: View, smooth: boolean) => {
      const v = clampPan(next, fit, viewport);
      view.current = v;
      setZoomed(v.scale > 1.01);
      if (smooth && !reduced) {
        void animate(scale, v.scale, VIEW_SPRING);
        void animate(x, v.x, VIEW_SPRING);
        void animate(y, v.y, VIEW_SPRING);
      } else {
        // jump(): also stops a spring still settling (e.g. from a double-click), so it can't pull back.
        scale.jump(v.scale);
        x.jump(v.x);
        y.jump(v.y);
      }
    },
    [fit, viewport, reduced, scale, x, y],
  );

  // Keep the view valid when the window changes size.
  useEffect(() => apply(view.current, false), [apply]);

  /** A point in client coordinates → relative to the viewport centre. */
  const focal = (cx: number, cy: number) => ({ x: cx - viewport.width / 2, y: cy - viewport.height / 2 });

  // Wheel / trackpad pinch (needs a non-passive listener to stop the page scrolling).
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const v = view.current;
      apply(zoomAt(v, v.scale * wheelFactor(e.deltaY), focal(e.clientX, e.clientY)), false);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  });

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    e.currentTarget.setPointerCapture?.(e.pointerId);
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      if (a && b) pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), view: view.current };
    }
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    const now = { x: e.clientX, y: e.clientY };
    pointers.current.set(e.pointerId, now);
    if (pointers.current.size >= 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()];
      if (!a || !b) return;
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      const mid = focal((a.x + b.x) / 2, (a.y + b.y) / 2);
      const start = pinch.current;
      apply(zoomAt(start.view, start.view.scale * (dist / start.dist), mid), false);
      return;
    }
    const v = view.current;
    if (v.scale <= 1.01) return;
    apply({ ...v, x: v.x + now.x - prev.x, y: v.y + now.y - prev.y }, false);
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
  };

  const zoomBy = (factor: number) =>
    apply(zoomAt(view.current, view.current.scale * factor, { x: 0, y: 0 }), true);

  useFocusTrap(panel, {
    initial: '[data-lightbox-close]',
    returnTo: () => document.querySelector<HTMLElement>('[data-toolbar="zoom"]'),
    onEscape: closeOverlay,
  });

  // Keyboard: + / - zoom, 0 resets, arrows pan while zoomed.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const v = view.current;
      const pan: Record<string, [number, number]> = {
        ArrowLeft: [PAN_STEP, 0],
        ArrowRight: [-PAN_STEP, 0],
        ArrowUp: [0, PAN_STEP],
        ArrowDown: [0, -PAN_STEP],
      };
      if (e.key === '+' || e.key === '=') zoomBy(STEP);
      else if (e.key === '-' || e.key === '_') zoomBy(1 / STEP);
      else if (e.key === '0') apply(IDENTITY, true);
      else if (pan[e.key] && v.scale > 1.01) {
        const [dx, dy] = pan[e.key] ?? [0, 0];
        apply({ ...v, x: v.x + dx, y: v.y + dy }, true);
      } else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const fadeS = readMs('--panel-ms') / 1000;

  return (
    <motion.div
      ref={panel}
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="Zoomed drawing"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: fadeS } }}
      exit={{ opacity: 0, transition: { duration: fadeS } }}
    >
      <div
        ref={stage}
        className={styles.stage}
        data-zoomed={zoomed || undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={(e) => apply(toggleZoom(view.current, focal(e.clientX, e.clientY)), true)}
      >
        {art ? (
          <motion.div
            className={styles.art}
            data-testid="lightbox-art"
            style={{ width: fit.width, height: fit.height, scale, x, y }}
          >
            {art.srcs.map((src, i) => (
              <img
                key={src}
                src={largest(src)}
                alt={i === 0 ? art.alt : ''}
                draggable={false}
                data-rotate={art.rotate || undefined}
                style={{
                  backgroundColor: images[src]?.dominant,
                  // Drawn sideways: the box is upright, so the image takes the swapped size and turns to fill it.
                  ...(art.rotate
                    ? {
                        width: art.rotate % 180 ? fit.height : fit.width,
                        height: art.rotate % 180 ? fit.width : fit.height,
                        transform: `translate(-50%, -50%) rotate(${art.rotate}deg)`,
                      }
                    : {}),
                }}
              />
            ))}
          </motion.div>
        ) : (
          <p className={styles.empty}>nothing drawn on this spread</p>
        )}
      </div>
      <div className={styles.controls}>
        <button
          type="button"
          className={styles.button}
          aria-label="Zoom out"
          onClick={() => zoomBy(1 / STEP)}
        >
          <ToolIcon name="minus" />
        </button>
        <button type="button" className={styles.button} aria-label="Zoom in" onClick={() => zoomBy(STEP)}>
          <ToolIcon name="plus" />
        </button>
        <button
          type="button"
          className={styles.button}
          aria-label="Close zoom"
          data-lightbox-close
          onClick={closeOverlay}
        >
          <ToolIcon name="close" />
        </button>
      </div>
    </motion.div>
  );
}
