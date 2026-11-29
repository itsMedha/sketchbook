import { motion, useReducedMotion } from 'motion/react';
import { useState, type ReactNode } from 'react';
import { usePointerTilt } from '../../hooks/usePointerTilt';
import { useBook } from '../../state/useBook';
import { viewKind } from '../../state/view';
import { readMs } from '../../styles/tokens';
import styles from './ClosedBook.module.css';

/**
 * Wraps the book. While it lies closed (front or back) it bobs gently and leans towards the pointer
 * (PLAN.md 9.1). Hovering stops the bob; opening or any flip settles it flat. Reduced motion: neither.
 */
export function ClosedBook({ children, className }: { children: ReactNode; className?: string }) {
  const { state } = useBook();
  const reduced = useReducedMotion() ?? false;
  const [hover, setHover] = useState(false);
  const closed = viewKind(state.spread, state.openCount) !== 'open' && !state.flip;
  const { rotateX, rotateY } = usePointerTilt(closed && !reduced);
  const floating = closed && !hover && !reduced;

  return (
    <motion.div
      className={className ? `${styles.closedBook} ${className}` : styles.closedBook}
      data-floating={floating || undefined}
      style={{ rotateX, rotateY, transformPerspective: 1600 }}
      animate={floating ? { y: [0, -4, 0, 4, 0], rotateZ: [0, -0.4, 0, 0.4, 0] } : { y: 0, rotateZ: 0 }}
      transition={
        floating
          ? { duration: readMs('--float-ms') / 1000, ease: 'easeInOut', repeat: Infinity }
          : { duration: readMs('--panel-ms') / 1000, ease: 'easeOut' }
      }
      onHoverStart={() => setHover(true)}
      onHoverEnd={() => setHover(false)}
    >
      {children}
    </motion.div>
  );
}
