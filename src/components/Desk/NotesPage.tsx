import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';
import type { Spread } from '../../content/types';
import { useFitSvgText } from '../../hooks/useFitSvgText';
import { PAGE_TEXT, PAGE_VIEWBOX, pageNotes } from '../../state/deskNotes';
import { writeOnSchedule, writeOnTotal } from '../../state/marginMath';
import { readMs } from '../../styles/tokens';
import { NOTE_ICON_PATHS } from '../Margins/iconPaths';
import { useMargins } from '../Margins/marginsContext';
import styles from './DeskNotes.module.css';

const BASE = import.meta.env.BASE_URL;
/** How long each character takes to fade up (same as the margin notes). */
const CHAR_FADE_MS = 120;

/**
 * The right page (LAYOUT-v3 → Right page text): `spread.notes` written on the ruled lines of
 * notes-page.svg, one note after another letter by letter (the write-on), then the arrows may draw.
 * Live SVG text; a visually hidden list carries it for screen readers.
 */
export function NotesPage({ notes, doneKey }: { notes: Spread['notes']; doneKey: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const reduced = useReducedMotion() ?? false;
  const { markDone } = useMargins();
  const items = pageNotes(notes);
  const charMs = reduced ? 0 : readMs('--writeon-char-ms');
  const slots = writeOnSchedule(
    items.map((n) => n.text.length),
    charMs,
  );
  const total = reduced ? 0 : writeOnTotal(slots, CHAR_FADE_MS);
  useFitSvgText(svg, [notes]);

  useEffect(() => {
    const timer = setTimeout(() => markDone(doneKey), total);
    return () => clearTimeout(timer);
  }, [doneKey, total, markDone]);

  return (
    <>
      <svg
        ref={svg}
        className={styles.svg}
        viewBox={`0 0 ${PAGE_VIEWBOX.width} ${PAGE_VIEWBOX.height}`}
        aria-hidden
      >
        <image href={`${BASE}notes/notes-page.svg`} width={PAGE_VIEWBOX.width} height={PAGE_VIEWBOX.height} />
        {items.map((n, i) => {
          const start = slots[i]?.start ?? 0;
          return (
            <g key={n.key} data-note={n.key}>
              <motion.g
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: start / 1000, duration: readMs('--panel-ms') / 1000 }}
              >
                <g
                  className={styles.icon}
                  transform={`translate(${PAGE_TEXT.x} ${n.headingY - PAGE_TEXT.iconLift}) scale(${PAGE_TEXT.iconScale})`}
                >
                  {NOTE_ICON_PATHS[n.key].map((d) => (
                    <path key={d} d={d} />
                  ))}
                </g>
                <text className={styles.pageKey} x={PAGE_TEXT.labelX} y={n.headingY}>
                  {n.label}
                </text>
              </motion.g>
              <text
                className={styles.pageText}
                x={PAGE_TEXT.x}
                y={n.textY}
                data-max={PAGE_TEXT.max}
                data-note-text
              >
                {charMs > 0
                  ? [...n.text].map((ch, c) => (
                      <motion.tspan
                        key={c}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: (start + c * charMs) / 1000, duration: CHAR_FADE_MS / 1000 }}
                      >
                        {ch}
                      </motion.tspan>
                    ))
                  : n.text}
              </text>
            </g>
          );
        })}
      </svg>
      <ul className={styles.srOnly} aria-label="Notes">
        {items.map((n) => (
          <li key={n.key}>
            {n.label}: {n.text}
          </li>
        ))}
      </ul>
    </>
  );
}
