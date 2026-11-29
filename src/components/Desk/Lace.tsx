import { flipTarget } from '../../state/bookMachine';
import { useBook } from '../../state/useBook';
import { viewKind } from '../../state/view';
import styles from './Lace.module.css';

const BASE = import.meta.env.BASE_URL;

/**
 * The lace the book lies on (LAYOUT-v3): the wide frame around the open spread, the tall one around the
 * closed book. They crossfade over --cover-ms while the cover turns: the same "where is the book heading"
 * rule the book uses to re-centre (a click/key flip switches at once, a drag once it lands).
 * Opacity only; reduced motion swaps instantly.
 */
export function Lace() {
  const { state } = useBook();
  const heading = state.flip && state.flip.source !== 'drag' ? flipTarget(state) : state.spread;
  const open = viewKind(heading, state.openCount) === 'open';
  return (
    <div className={styles.lace} data-open={open || undefined} data-testid="lace" aria-hidden>
      {/* the same light lace file in both themes */}
      <img
        className={styles.wide}
        src={`${BASE}lace/lace-frame-desktop-light.webp`}
        alt=""
        decoding="async"
      />
      <img className={styles.tall} src={`${BASE}lace/lace-frame-closed.webp`} alt="" decoding="async" />
    </div>
  );
}
