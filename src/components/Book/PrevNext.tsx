import { useFlipActions } from '../../hooks/useFlipActions';
import { useBook } from '../../state/useBook';
import styles from './PrevNext.module.css';

/** Round back/forward buttons under the book. Clicks during a flip queue one more (PLAN.md 8). */
export function PrevNext({ position }: { position: 'prev' | 'next' }) {
  const { state } = useBook();
  const { next, prev, canNext, canPrev } = useFlipActions();

  if (position === 'prev') {
    return (
      <button
        type="button"
        className={styles.button}
        aria-label="Previous page"
        data-nav="prev"
        disabled={!canPrev}
        onClick={prev}
      >
        <Chevron dir="left" />
      </button>
    );
  }

  return (
    <button
      type="button"
      className={styles.button}
      aria-label={state.spread === 0 ? 'Open the book' : 'Next page'}
      data-nav="next"
      disabled={!canNext}
      onClick={next}
    >
      <Chevron dir="right" />
    </button>
  );
}

function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
      <path
        d={dir === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
