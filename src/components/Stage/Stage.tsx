import type { CSSProperties, ReactNode } from 'react';
import styles from './Stage.module.css';

interface StageProps {
  'aria-label': string;
  style?: CSSProperties;
  /** full-width row above the three columns */
  top?: ReactNode;
  left?: ReactNode;
  centre?: ReactNode;
  right?: ReactNode;
  children?: ReactNode;
}

/** The full-viewport navy desk: a top bar, then margins | book | margins. */
export function Stage({ top, left, centre, right, children, ...rest }: StageProps) {
  return (
    <main className={styles.stage} data-testid="stage" {...rest}>
      {top}
      <div className={styles.columns}>
        <div className={styles.centre}>{centre}</div>
        <div className={styles.left}>{left}</div>
        <div className={styles.right}>{right}</div>
      </div>
      {children}
    </main>
  );
}
