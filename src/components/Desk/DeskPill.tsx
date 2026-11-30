import { useBook } from '../../state/useBook';
import { deskPill } from '../../state/view';
import styles from './DeskPill.module.css';

/**
 * The page pill, top right (LAYOUT-v3 → Both states): frosted, `page 8 of 16` with the numbers in --num,
 * `cover` / `back cover` when closed. Spoken changes come from the live region, so the pill itself stays quiet.
 */
export function DeskPill({ className }: { className?: string | undefined }) {
  const { book, state, toSpread, spreadOpenCount } = useBook();
  const pill = deskPill(toSpread(state.spread), spreadOpenCount, book.spreads.length);
  return (
    <p className={[styles.pill, className].filter(Boolean).join(' ')} data-testid="page-pill">
      {/* one span: the pill is a grid, and loose text and numbers would each become a grid item */}
      <span>
        {pill.kind === 'page' ? (
          <>
            page <b className={styles.num}>{pill.n}</b> of <b className={styles.num}>{pill.total}</b>
          </>
        ) : (
          pill.text
        )}
      </span>
    </p>
  );
}
