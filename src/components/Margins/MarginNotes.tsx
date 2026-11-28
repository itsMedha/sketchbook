import { motion, useReducedMotion } from 'motion/react';
import { useEffect } from 'react';
import type { NoteKey, Spread } from '../../content/types';
import { writeOnSchedule, writeOnTotal } from '../../state/marginMath';
import { readMs } from '../../styles/tokens';
import { NoteIcon } from './icons';
import { useMargins } from './marginsContext';
import styles from './Margins.module.css';
import { WriteOn } from './WriteOn';

const ORDER: NoteKey[] = ['drawing', 'learned', 'redo'];
const LABELS: Record<NoteKey, string> = { drawing: 'drawing', learned: 'learned', redo: "i'd redo" };
/** How long each character takes to fade up. */
const CHAR_FADE_MS = 120;

interface MarginNotesProps {
  notes: Spread['notes'];
  /** settledKey of the view these notes belong to; reported once they've finished writing */
  doneKey: string;
}

/**
 * Left margin notes, drawing → learned → redo. They write themselves on one after another once the
 * flip has landed (they only mount then), and report when they're done so the arrows can draw.
 */
export function MarginNotes({ notes, doneKey }: MarginNotesProps) {
  const reduced = useReducedMotion() ?? false;
  const { markDone } = useMargins();
  const present = ORDER.filter((key) => notes?.[key]);
  const texts = present.map((key) => notes?.[key] ?? '');
  const charMs = reduced ? 0 : readMs('--writeon-char-ms');
  const slots = writeOnSchedule(
    texts.map((t) => t.length),
    charMs,
  );
  const total = reduced ? 0 : writeOnTotal(slots, CHAR_FADE_MS);

  useEffect(() => {
    const timer = setTimeout(() => markDone(doneKey), total);
    return () => clearTimeout(timer);
  }, [doneKey, total, markDone]);

  if (present.length === 0) return null;
  return (
    <ul className={styles.notes} aria-label="Notes">
      {present.map((key, i) => {
        const start = slots[i]?.start ?? 0;
        return (
          <li key={key} className={styles.note} data-note={key}>
            <motion.span
              className={styles.noteLabel}
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: start / 1000, duration: readMs('--panel-ms') / 1000 }}
            >
              <NoteIcon note={key} />
              {LABELS[key]}
            </motion.span>
            <span className={styles.noteText} data-note-text>
              <WriteOn text={texts[i] ?? ''} start={start} charMs={charMs} fadeMs={CHAR_FADE_MS} />
            </span>
          </li>
        );
      })}
    </ul>
  );
}
