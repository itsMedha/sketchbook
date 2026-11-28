import { useEffect, useRef, useState } from 'react';
import { contentSpreadAt } from '../../content/derive';
import { useSettledView } from '../../hooks/useSettledView';
import { announcement } from '../../state/announce';
import { useBook } from '../../state/useBook';
import styles from './LiveAnnouncer.module.css';

/**
 * A polite live region (PLAN.md 11): once a flip lands it says where the book is, e.g.
 * "Spread 7 of 13, 14 July 2025, Orange season". Quiet on first load.
 */
export function LiveAnnouncer() {
  const { book, spreadOpenCount } = useBook();
  const view = useSettledView();
  const [text, setText] = useState('');
  const first = useRef(true);

  useEffect(() => {
    if (view === null) return;
    if (first.current) {
      first.current = false;
      return;
    }
    setText(announcement(view, spreadOpenCount, contentSpreadAt(book, view)));
  }, [view, spreadOpenCount, book]);

  return (
    <div className={styles.live} role="status" aria-live="polite" data-testid="live-region">
      {text}
    </div>
  );
}
