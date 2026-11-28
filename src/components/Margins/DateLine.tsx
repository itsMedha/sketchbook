import { AnimatePresence, motion } from 'motion/react';
import { contentSpreadAt } from '../../content/derive';
import { useSettledView } from '../../hooks/useSettledView';
import { useBook } from '../../state/useBook';
import { readMs } from '../../styles/tokens';
import styles from './Margins.module.css';

/** The date above the book. Crossfades with a 4px rise. The line keeps its height so the book never moves. */
export function DateLine() {
  const { book } = useBook();
  const view = useSettledView();
  const date = view === null ? undefined : contentSpreadAt(book, view)?.date;
  return (
    <p className={styles.date} data-testid="date-line">
      <AnimatePresence mode="wait" initial={false}>
        {date && (
          <motion.span
            key={date}
            className={styles.dateText}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0, transition: { duration: readMs('--panel-ms') / 1000 } }}
            exit={{ opacity: 0, y: -4, transition: { duration: readMs('--margin-out-ms') / 1000 } }}
          >
            {date}
          </motion.span>
        )}
      </AnimatePresence>
    </p>
  );
}
