import { useBook } from '../../state/useBook';
import { lastView } from '../../state/bookMachine';
import { pillText } from '../../state/view';
import styles from './TopBar.module.css';

export function TopBar() {
  const { book, state, dispatch, pushNext, toSpread, spreadOpenCount } = useBook();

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
      <button type="button" className={styles.title} onClick={close}>
        {/* The visible text is the start of the name (WCAG 2.5.3); the action is added for screen readers. */}
        {book.title} · {book.volume}
        <span className={styles.srOnly}>, close the book</span>
      </button>
      <p className={styles.pill} data-testid="page-pill">
        {pillText(toSpread(state.spread), spreadOpenCount)}
      </p>
    </header>
  );
}
