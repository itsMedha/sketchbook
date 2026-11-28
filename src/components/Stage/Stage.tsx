import type { ReactNode } from 'react';
import styles from './Stage.module.css';

interface StageProps {
  'aria-label': string;
  children?: ReactNode;
}

/** The full-viewport navy desk everything sits on. */
export function Stage({ children, ...rest }: StageProps) {
  return (
    <main className={styles.stage} data-testid="stage" {...rest}>
      {children}
    </main>
  );
}
