import { contentSpreadAt } from '../../content/derive';
import { useBook } from '../../state/useBook';
import { viewKind } from '../../state/view';
import { GalleryLabel } from './GalleryLabel';
import { MarginNotes } from './MarginNotes';
import styles from './Margins.module.css';

function useMarginContent() {
  const { book, state } = useBook();
  const kind = viewKind(state.spread, state.openCount);
  const spread = kind === 'open' ? contentSpreadAt(book, state.spread) : undefined;
  return { book, kind, spread, fullBleed: spread?.layout === 'full-bleed' };
}

/** Left of the book: intro while closed, notes while open, the outro message on the back cover. */
export function LeftMargin() {
  const { book, kind, spread, fullBleed } = useMarginContent();
  return (
    <aside className={styles.left} data-dim={fullBleed || undefined} data-testid="margin-left">
      {kind === 'closed-front' && (
        <ul className={styles.intro}>
          {book.intro.left.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}
      {kind === 'open' && <MarginNotes key={spread?.id} notes={spread?.notes} />}
      {kind === 'closed-back' && <p className={styles.outro}>{book.outro.message}</p>}
    </aside>
  );
}

/** Right of the book: intro while closed, the gallery label while open, links on the back cover. */
export function RightMargin() {
  const { book, kind, spread, fullBleed } = useMarginContent();
  return (
    <aside className={styles.right} data-dim={fullBleed || undefined} data-testid="margin-right">
      {kind === 'closed-front' && <p className={styles.introRight}>{book.intro.right}</p>}
      {kind === 'open' && <GalleryLabel key={spread?.id} label={spread?.label} compact={fullBleed} />}
      {kind === 'closed-back' && (
        <ul className={styles.links}>
          {book.outro.links.map((link) => (
            <li key={link.href}>
              <a href={link.href}>{link.label}</a>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
