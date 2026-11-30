import { DeskPill } from '../Desk/DeskPill';
import { ThemeSwitch } from '../Desk/ThemeSwitch';
import styles from './PhoneHeader.module.css';

/**
 * The phone's top row, matching the desktop: the frosted page pill on the left and the day/night switch on
 * the right. The title is a visually hidden h1 (‹ on the first page closes the book, as on desktop).
 */
export function PhoneHeader({ title }: { title: string }) {
  return (
    <header className={styles.bar}>
      <h1 className={styles.srOnly}>{title}</h1>
      <DeskPill className={styles.inBar} />
      <ThemeSwitch className={styles.inBar} />
    </header>
  );
}
