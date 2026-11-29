import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';
import { contentSpreadAt } from '../../content/derive';
import { settledKey, useSettledView } from '../../hooks/useSettledView';
import { flipTarget } from '../../state/bookMachine';
import { useBook } from '../../state/useBook';
import { viewKind } from '../../state/view';
import { readMs } from '../../styles/tokens';
import styles from './DeskNotes.module.css';
import { LabelCard } from './LabelCard';
import { NotesPage } from './NotesPage';

const BASE = import.meta.env.BASE_URL;

/** Fades in once a flip has landed (--panel-ms) and out quickly when the next one starts (--margin-out-ms). */
function Fade({
  className,
  testId,
  children,
}: {
  className: string | undefined;
  testId: string;
  children: ReactNode;
}) {
  return (
    <motion.div
      className={className}
      data-testid={testId}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: readMs('--panel-ms') / 1000 } }}
      exit={{ opacity: 0, transition: { duration: readMs('--margin-out-ms') / 1000 } }}
    >
      {children}
    </motion.div>
  );
}

/**
 * The paper notes around the open book (LAYOUT-v3 → Open state): the card on the left (`spread.label`),
 * the lined page on the right (`spread.notes`), the star on the card and the dragonfly on the lace.
 *
 * - The card and page swap per spread like the old margins: out as a flip starts, in once it lands.
 * - The star and dragonfly stay while the book is open; they fade in after it opens and out first when
 *   it closes. Closed shows nothing but the book in its lace.
 * - Full-bleed spreads dim both notes to 35% until hovered.
 */
export function DeskNotes() {
  const { book, state, spreadOpenCount } = useBook();
  const view = useSettledView();
  const kind = view === null ? null : viewKind(view, spreadOpenCount);
  const spread = kind === 'open' && view !== null ? contentSpreadAt(book, view) : undefined;
  const dim = spread?.layout === 'full-bleed' || undefined;

  const heading = state.flip && state.flip.source !== 'drag' ? flipTarget(state) : state.spread;
  const open =
    viewKind(state.spread, state.openCount) === 'open' && viewKind(heading, state.openCount) === 'open';

  return (
    <>
      <AnimatePresence mode="wait">
        {view !== null && spread?.label && (
          <Fade key={`card-${view}`} className={styles.card} testId="label-card">
            <div className={styles.paper} data-dim={dim}>
              <LabelCard label={spread.label} />
            </div>
          </Fade>
        )}
      </AnimatePresence>
      <AnimatePresence mode="wait">
        {view !== null && spread?.notes && (
          <Fade key={`page-${view}`} className={styles.page} testId="notes-page">
            <div className={styles.paper} data-dim={dim}>
              <NotesPage notes={spread.notes} doneKey={settledKey(view)} />
            </div>
          </Fade>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {open && (
          <motion.img
            key="star"
            className={`${styles.sticker} ${styles.star}`}
            src={`${BASE}stickers/star-combined.svg`}
            alt=""
            aria-hidden
            data-testid="sticker-star"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: readMs('--panel-ms') / 1000 } }}
            exit={{ opacity: 0, transition: { duration: readMs('--margin-out-ms') / 1000 } }}
          />
        )}
        {open && (
          <motion.img
            key="dragonfly"
            className={`${styles.sticker} ${styles.dragonfly}`}
            src={`${BASE}stickers/dragonfly-ornate.webp`}
            alt=""
            aria-hidden
            data-testid="sticker-dragonfly"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: readMs('--panel-ms') / 1000 } }}
            exit={{ opacity: 0, transition: { duration: readMs('--margin-out-ms') / 1000 } }}
          />
        )}
      </AnimatePresence>
    </>
  );
}
