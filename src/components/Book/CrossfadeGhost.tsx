import { motion } from 'motion/react';
import type { LeafFace } from '../../content/types';
import { readMs } from '../../styles/tokens';
import styles from './CrossfadeGhost.module.css';
import { PageFace } from './PageFace';

export interface Ghost {
  id: string;
  /** the faces that were showing when the flip started */
  left: LeafFace | null;
  right: LeafFace | null;
  /** the book's sideways shift (in page widths) at that moment */
  shift: number;
}

interface CrossfadeGhostProps {
  ghost: Ghost;
  /** old shift − new shift, so the snapshot stays where it was even though the book has moved */
  offset: number;
  paper: string;
  coverAlts: { front: string; back: string };
  pageW: number;
  zIndex: number;
  onDone: () => void;
}

/**
 * Reduced motion (PLAN.md 11): a flip, or a cover opening, is a 200ms crossfade. The book has already
 * landed underneath; this snapshot of the old pages fades away on top of it. Opacity only.
 */
export function CrossfadeGhost({
  ghost,
  offset,
  paper,
  coverAlts,
  pageW,
  zIndex,
  onDone,
}: CrossfadeGhostProps) {
  const face = (f: LeafFace | null, side: 'left' | 'right') =>
    f && (
      <div className={`${styles.page} ${styles[side]}`}>
        <PageFace
          face={f}
          side="front"
          paper={paper}
          coverAlt={f.kind === 'cover' ? coverAlts[f.which] : ''}
          showImage
          eager
          highPriority={false}
          pageW={pageW}
          hidden
        />
      </div>
    );

  return (
    <motion.div
      className={styles.ghost}
      aria-hidden
      data-testid="crossfade-ghost"
      style={{ zIndex, x: `calc(${offset} * var(--page-w))` }}
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ duration: readMs('--crossfade-ms') / 1000, ease: 'linear' }}
      onAnimationComplete={onDone}
    >
      {face(ghost.left, 'left')}
      {face(ghost.right, 'right')}
    </motion.div>
  );
}
