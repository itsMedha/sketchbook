import type { NoteKey, Spread } from '../../content/types';
import { NoteIcon } from './icons';
import styles from './Margins.module.css';

const ORDER: NoteKey[] = ['drawing', 'learned', 'redo'];
const LABELS: Record<NoteKey, string> = { drawing: 'drawing', learned: 'learned', redo: "i'd redo" };

/** Left margin notes, in the order drawing → learned → redo. Static for now (write-on is Phase 4). */
export function MarginNotes({ notes }: { notes: Spread['notes'] }) {
  const present = ORDER.filter((key) => notes?.[key]);
  if (present.length === 0) return null;
  return (
    <ul className={styles.notes} aria-label="Notes">
      {present.map((key) => {
        return (
          <li key={key} className={styles.note} data-note={key}>
            <span className={styles.noteLabel}>
              <NoteIcon note={key} />
              {LABELS[key]}
            </span>
            <span className={styles.noteText}>{notes?.[key]}</span>
          </li>
        );
      })}
    </ul>
  );
}
