import { MAX_STACK_LAYERS, stackLayers } from '../../state/flipMath';
import styles from './StackEdges.module.css';

interface StackEdgesProps {
  side: 'left' | 'right';
  pagesOnSide: number;
  totalPages: number;
}

/**
 * Thin layers under one half of the book suggesting the pages left on that side (PLAN.md 9.3).
 * All six layers always exist; the visible ones slide out, the rest tuck in and fade.
 */
export function StackEdges({ side, pagesOnSide, totalPages }: StackEdgesProps) {
  const count = stackLayers(pagesOnSide, totalPages);
  const out = side === 'right' ? 1 : -1;
  return (
    <div className={`${styles.stack} ${styles[side]}`} aria-hidden data-layers={count}>
      {Array.from({ length: MAX_STACK_LAYERS }, (_, i) => {
        const n = MAX_STACK_LAYERS - i; // paint the deepest layer first
        const shown = n <= count;
        return (
          <div
            key={n}
            className={styles.layer}
            style={{
              transform: shown ? `translate(${out * n * 2}px, ${n}px)` : 'translate(0, 0)',
              opacity: shown ? 1 : 0,
            }}
          />
        );
      })}
    </div>
  );
}
