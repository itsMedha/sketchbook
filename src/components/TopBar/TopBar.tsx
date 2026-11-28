import { useBook } from '../../state/useBook';
import { lastView } from '../../state/bookMachine';
import { pillText } from '../../state/view';
import styles from './TopBar.module.css';

export function TopBar() {
  const { book, state, dispatch, pushNext } = useBook();

  // Closes the book and goes to #/ as a navigation (Back reopens where you were).
  const close = () => {
    if (state.status === 'open') {
      pushNext.current = true;
      dispatch({ type: 'CLOSE' });
    } else if (state.spread === lastView(state)) {
      pushNext.current = true;
      dispatch({ type: 'JUMP', to: 0 });
    }
  };

  return (
    <header className={styles.bar}>
      <button
        type="button"
        className={styles.title}
        onClick={close}
        aria-label={`${book.title}, close the book`}
      >
        {book.title} · {book.volume}
      </button>
      <p className={styles.pill} data-testid="page-pill" aria-live="polite">
        {pillText(state.spread, state.openCount)}
      </p>
    </header>
  );
}
