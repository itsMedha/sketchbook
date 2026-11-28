import { useBook } from '../../state/useBook';
import { lastView } from '../../state/bookMachine';
import { pillText } from '../../state/view';
import styles from './TopBar.module.css';

export function TopBar() {
  const { book, state, dispatch } = useBook();

  const close = () => {
    // Routing to #/ arrives with useHashRoute in Phase 5.
    if (state.status === 'open') dispatch({ type: 'CLOSE' });
    else if (state.spread === lastView(state)) dispatch({ type: 'JUMP', to: 0 });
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
