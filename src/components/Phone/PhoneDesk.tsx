import type { ReactNode } from 'react';
import { DeskContext } from '../Desk/deskContext';
import styles from './PhoneDesk.module.css';

const BASE = import.meta.env.BASE_URL;

/**
 * Phones (< 1000px): the portrait day and night photos fixed behind the page, crossfading with the theme like
 * the desktop desk. The page itself scrolls normally on top. --s is 1 here, so the v3 controls that are sized
 * in stage px (the pill, the switch, the toolbar, the thumbnails) take their design size; DeskContext gives
 * the toolbar and thumbnails their v3 look, with a few phone tweaks in their own CSS.
 */
export function PhoneDesk({ children }: { children: ReactNode }) {
  return (
    <div className={styles.phone} data-testid="phone-desk">
      <div
        className={`${styles.bg} ${styles.light}`}
        style={{ backgroundImage: `url(${BASE}backgrounds/bg-light-mobile.webp)` }}
        aria-hidden
      />
      <div
        className={`${styles.bg} ${styles.dark}`}
        style={{ backgroundImage: `url(${BASE}backgrounds/bg-dark-mobile.webp)` }}
        aria-hidden
      />
      <DeskContext.Provider value>{children}</DeskContext.Provider>
    </div>
  );
}
