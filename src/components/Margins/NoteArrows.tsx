import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useLayoutEffect, useRef, useState } from 'react';
import { contentSpreadAt } from '../../content/derive';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { settledKey, useSettledView } from '../../hooks/useSettledView';
import { arrowShape, pageTarget, type ArrowShape } from '../../state/marginMath';
import { useBook } from '../../state/useBook';
import { viewKind } from '../../state/view';
import { readMs } from '../../styles/tokens';
import { useMargins } from './marginsContext';
import styles from './NoteArrows.module.css';

/** Gap between the end of a note and the start of its arrow (px). */
const GAP = 10;

/**
 * Hand-drawn arrows from a note to the spot on the page it's about (PLAN.md 9.4). An overlay SVG over the
 * whole stage; positions come from the live layout and are recomputed on resize. Desktop only. They draw
 * themselves in once the notes have finished writing on.
 */
export function NoteArrows() {
  const { book, spreadOpenCount } = useBook();
  const view = useSettledView();
  const { doneKey } = useMargins();
  const desktop = useMediaQuery('(min-width: 1000px)');
  const reduced = useReducedMotion() ?? false;
  const svgRef = useRef<SVGSVGElement>(null);
  const [shapes, setShapes] = useState<(ArrowShape & { id: string })[]>([]);

  const open = view !== null && viewKind(view, spreadOpenCount) === 'open';
  const spread = open ? contentSpreadAt(book, view) : undefined;
  const arrows = spread?.arrows;
  const ready = desktop && open && !!arrows?.length && doneKey === settledKey(view);

  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!ready || !svg || !arrows || !spread) {
      setShapes([]);
      return;
    }
    const stage = svg.parentElement;
    const measure = () => {
      const origin = svg.getBoundingClientRect();
      const bookEl = stage?.querySelector('section[aria-roledescription="book"]');
      if (!bookEl) return;
      const b = bookEl.getBoundingClientRect();
      const bookRect = {
        left: b.left - origin.left,
        top: b.top - origin.top,
        width: b.width,
        height: b.height,
      };
      const next: (ArrowShape & { id: string })[] = [];
      for (const arrow of arrows) {
        // Desktop v3: the note is on the right page, so the arrow leaves its left edge and runs left onto the
        // book. Otherwise (the old margins) it leaves the note's right edge.
        const onPage = stage?.querySelector(
          `[data-testid="notes-page"] [data-note="${arrow.note}"] [data-note-text]`,
        );
        const note =
          onPage ??
          stage?.querySelector(`[data-testid="margin-left"] [data-note="${arrow.note}"] [data-note-text]`);
        if (!note) continue;
        const n = note.getBoundingClientRect();
        const from = {
          x: (onPage ? n.left - GAP : n.right + GAP) - origin.left,
          y: n.top + n.height / 2 - origin.top,
        };
        const to = pageTarget(bookRect, arrow.side, arrow.x, arrow.y);
        const id = `${spread.id}:${arrow.note}:${arrow.side}`;
        next.push({ ...arrowShape(from, to, id), id });
      }
      setShapes(next);
    };
    measure();
    window.addEventListener('resize', measure);
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    if (stage) observer?.observe(stage);
    return () => {
      window.removeEventListener('resize', measure);
      observer?.disconnect();
    };
  }, [ready, arrows, spread]);

  const drawS = reduced ? 0 : readMs('--arrow-draw-ms') / 1000;

  return (
    <svg ref={svgRef} className={styles.overlay} aria-hidden data-testid="note-arrows">
      <AnimatePresence>
        {shapes.map((s) => (
          <motion.g
            key={s.id}
            data-arrow={s.id}
            data-tip-x={s.tip.x}
            data-tip-y={s.tip.y}
            exit={{ opacity: 0, transition: { duration: readMs('--margin-out-ms') / 1000 } }}
          >
            <motion.path
              className={styles.stroke}
              d={s.shaft}
              initial={reduced ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: drawS, ease: 'easeOut' }}
            />
            <motion.path
              className={styles.stroke}
              d={s.head}
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: drawS * 0.85, duration: drawS * 0.3 }}
            />
          </motion.g>
        ))}
      </AnimatePresence>
    </svg>
  );
}
