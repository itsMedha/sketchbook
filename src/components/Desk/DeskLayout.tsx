import type { ReactNode } from 'react';
import { Book } from '../Book/Book';
import { ClosedBook } from '../Cover/ClosedBook';
import { NoteArrows } from '../Margins/NoteArrows';
import { LeftMargin, RightMargin } from '../Margins/Margins';
import { Timeline } from '../Timeline/Timeline';
import { Toolbar } from '../Toolbar/Toolbar';
import { TopBar } from '../TopBar/TopBar';
import styles from './DeskLayout.module.css';
import { Lace } from './Lace';

interface DeskLayoutProps {
  'aria-label': string;
  /** stage scale --s */
  s: number;
  deepLink: boolean;
}

function Slot({ className, children }: { className: string | undefined; children: ReactNode }) {
  return <div className={`${styles.slot} ${className}`}>{children}</div>;
}

/**
 * Everything on the desktop desk, placed in stage px (LAYOUT-v3). The lace and the book share one wrapper,
 * so the closed book's float and tilt move them together.
 *
 * Phase 8 step 2: the book and lace are final. The top bar, margins, timeline and toolbar still use their
 * old components in roughly their v3 places; steps 3 and 4 replace them.
 */
export function DeskLayout({ s, deepLink, ...rest }: DeskLayoutProps) {
  return (
    <main
      className={styles.layout}
      data-testid="stage"
      data-desk
      data-deep-link={deepLink || undefined}
      {...rest}
    >
      <Slot className={styles.top}>
        <TopBar />
      </Slot>
      <Slot className={styles.left}>
        <LeftMargin />
      </Slot>
      <Slot className={styles.right}>
        <RightMargin />
      </Slot>
      <ClosedBook className={styles.bookAndLace}>
        <Lace />
        <div className={styles.book}>
          <Book pageW={289 * s} pageH={438 * s} deskScale={s} />
        </div>
      </ClosedBook>
      <Slot className={styles.timeline}>
        <Timeline />
      </Slot>
      <Slot className={styles.toolbar}>
        <Toolbar />
      </Slot>
      <NoteArrows />
    </main>
  );
}
