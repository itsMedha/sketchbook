import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';
import { contentSpreadAt } from '../../content/derive';
import { settledKey, useSettledView } from '../../hooks/useSettledView';
import { useBook } from '../../state/useBook';
import { viewKind } from '../../state/view';
import { readMs } from '../../styles/tokens';
import { GalleryLabel } from './GalleryLabel';
import { MarginNotes } from './MarginNotes';
import styles from './Margins.module.css';

function useMarginContent() {
  const { book, spreadOpenCount } = useBook();
  const view = useSettledView();
  const kind = view === null ? null : viewKind(view, spreadOpenCount);
  const spread = kind === 'open' && view !== null ? contentSpreadAt(book, view) : undefined;
  return { book, view, kind, spread, fullBleed: spread?.layout === 'full-bleed' };
}

type Entrance = 'fade' | 'rise' | 'none';

/**
 * One margin's content for one settled view. Leaves quickly (150ms) as a flip starts; arrives once the
 * flip has landed: fades, rises 12px (the label), or not at all (notes write themselves on).
 */
function Panel({ entrance, children }: { entrance: Entrance; children: ReactNode }) {
  const reduced = useReducedMotion() ?? false;
  const initial = entrance === 'none' ? false : { opacity: 0, y: entrance === 'rise' && !reduced ? 12 : 0 };
  return (
    <motion.div
      className={styles.panel}
      initial={initial}
      animate={{ opacity: 1, y: 0, transition: { duration: readMs('--panel-ms') / 1000, ease: 'easeOut' } }}
      exit={{ opacity: 0, transition: { duration: readMs('--margin-out-ms') / 1000 } }}
    >
      {children}
    </motion.div>
  );
}

/** Left of the book: intro while closed, notes while open, the outro message on the back cover. */
export function LeftMargin() {
  const { book, view, kind, spread, fullBleed } = useMarginContent();
  return (
    <aside className={styles.left} data-dim={fullBleed || undefined} data-testid="margin-left">
      <AnimatePresence mode="wait">
        {view !== null && kind === 'closed-front' && (
          <Panel key={`intro-${view}`} entrance="fade">
            <ul className={styles.intro}>
              {book.intro.left.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </Panel>
        )}
        {view !== null && kind === 'open' && spread?.notes && (
          <Panel key={`notes-${view}`} entrance="none">
            <MarginNotes notes={spread.notes} doneKey={settledKey(view)} />
          </Panel>
        )}
        {view !== null && kind === 'closed-back' && (
          <Panel key={`outro-${view}`} entrance="fade">
            <p className={styles.outro}>{book.outro.message}</p>
          </Panel>
        )}
      </AnimatePresence>
    </aside>
  );
}

/** Right of the book: intro while closed, the gallery label while open, links on the back cover. */
export function RightMargin() {
  const { book, view, kind, spread, fullBleed } = useMarginContent();
  return (
    <aside className={styles.right} data-dim={fullBleed || undefined} data-testid="margin-right">
      <AnimatePresence mode="wait">
        {view !== null && kind === 'closed-front' && (
          <Panel key={`intro-${view}`} entrance="fade">
            <p className={styles.introRight}>{book.intro.right}</p>
          </Panel>
        )}
        {view !== null && kind === 'open' && spread?.label && (
          <Panel key={`label-${view}`} entrance="rise">
            <GalleryLabel label={spread.label} compact={fullBleed} />
          </Panel>
        )}
        {view !== null && kind === 'closed-back' && (
          <Panel key={`outro-${view}`} entrance="fade">
            <ul className={styles.links}>
              {book.outro.links.map((link) => (
                <li key={link.href}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </Panel>
        )}
      </AnimatePresence>
    </aside>
  );
}
