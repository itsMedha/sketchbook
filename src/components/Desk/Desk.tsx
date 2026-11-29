import type { CSSProperties, ReactNode } from 'react';
import type { StageBox } from '../../hooks/designStage';
import { DeskContext } from './deskContext';
import styles from './Desk.module.css';
import { ThemeSwitch } from './ThemeSwitch';

const BASE = import.meta.env.BASE_URL;

interface DeskProps {
  box: StageBox;
  children: ReactNode;
}

/**
 * The desktop desk (layout v3): the day and night photos full bleed behind everything, crossfading with the
 * theme, and the 1440×810 design stage centred on top, scaled by --s. Everything on the stage is placed in
 * stage px with calc(var(--s) * Npx).
 */
export function Desk({ box, children }: DeskProps) {
  const stageStyle = {
    '--s': box.s,
    left: box.left,
    top: box.top,
    width: box.width,
    height: box.height,
  } as CSSProperties;

  return (
    <div className={styles.desk} data-testid="desk">
      <div
        className={`${styles.bg} ${styles.light}`}
        style={{ backgroundImage: `url(${BASE}backgrounds/bg-light-desktop.webp)` }}
        aria-hidden
      />
      <div
        className={`${styles.bg} ${styles.dark}`}
        style={{ backgroundImage: `url(${BASE}backgrounds/bg-dark-desktop.webp)` }}
        aria-hidden
      />
      <div className={styles.stage} style={stageStyle} data-testid="design-stage">
        <DeskContext.Provider value>
          {children}
          <ThemeSwitch />
        </DeskContext.Provider>
      </div>
    </div>
  );
}
