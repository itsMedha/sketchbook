import { contentSpreadAt } from '../../content/derive';
import { useBook } from '../../state/useBook';
import styles from './Margins.module.css';

/** The date above the book. Keeps its height when empty so the book never moves. */
export function DateLine() {
  const { book, state } = useBook();
  const date = contentSpreadAt(book, state.spread)?.date;
  return (
    <p className={styles.date} data-testid="date-line">
      {date ?? ' '}
    </p>
  );
}
