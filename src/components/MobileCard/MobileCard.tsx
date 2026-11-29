import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useState, type ReactNode } from 'react';
import { contentSpreadAt } from '../../content/derive';
import type { NoteKey } from '../../content/types';
import { settledKey, useSettledView } from '../../hooks/useSettledView';
import { useBook } from '../../state/useBook';
import { viewKind } from '../../state/view';
import { readMs } from '../../styles/tokens';
import { LabelCard } from '../Desk/LabelCard';
import { NotesPage } from '../Desk/NotesPage';
import styles from './MobileCard.module.css';

const ORDER: NoteKey[] = ['drawing', 'learned', 'redo'];
const BASE = import.meta.env.BASE_URL;

/**
 * Phones (PLAN.md 10): a card under the book in place of the desk's paper notes. One side is the lined page
 * with the notes, the other the label card (the same SVG papers as the desk, layout v3), with the star on its
 * card; tapping turns it over in 3D (a crossfade with reduced motion). On the
 * covers it carries the intro or the outro. It swaps, like the margins, once a flip has landed.
 */
export function MobileCard() {
  const { book, mode, spreadOpenCount } = useBook();
  const view = useSettledView();
  if (mode !== 'single') return null;

  const kind = view === null ? null : viewKind(view, spreadOpenCount);
  const spread = kind === 'open' && view !== null ? contentSpreadAt(book, view) : undefined;

  let content: ReactNode = null;
  if (kind === 'closed-front') {
    content = (
      <Card
        key="intro"
        faces={[<Intro key="intro" lines={book.intro.left} text={book.intro.right} />]}
        names={[]}
      />
    );
  } else if (kind === 'closed-back') {
    content = (
      <Card
        key="outro"
        faces={[<Outro key="outro" message={book.outro.message} links={book.outro.links} />]}
        names={[]}
      />
    );
  } else if (spread) {
    const faces: ReactNode[] = [];
    const names: string[] = [];
    if (ORDER.some((k) => spread.notes?.[k])) {
      faces.push(<NotesPage key="notes" notes={spread.notes} doneKey={settledKey(view ?? 0)} />);
      names.push('notes');
    }
    if (spread.label) {
      faces.push(
        // the star on the label card's corner, as on the desk
        <div key="label" className={styles.labelFace}>
          <img
            className={styles.star}
            src={`${BASE}stickers/star-combined.svg`}
            alt=""
            aria-hidden
            data-testid="sticker-star"
          />
          <LabelCard label={spread.label} />
        </div>,
      );
      names.push('label');
    }
    if (faces.length) content = <Card key={spread.id} faces={faces} names={names} />;
  }

  return (
    <div className={styles.slot} data-testid="mobile-card">
      <AnimatePresence mode="wait">{content}</AnimatePresence>
    </div>
  );
}

function Card({ faces, names }: { faces: ReactNode[]; names: string[] }) {
  const reduced = useReducedMotion() ?? false;
  const [flipped, setFlipped] = useState(false);
  const s = readMs('--panel-ms') / 1000;
  const turns = faces.length > 1;
  const showing = flipped ? 1 : 0;

  const body = (
    <motion.div
      className={styles.card}
      style={{ rotateY: reduced ? 0 : undefined }}
      animate={reduced ? undefined : { rotateY: flipped ? 180 : 0 }}
      transition={{ duration: 2 * s, ease: [0.645, 0.045, 0.355, 1] }}
    >
      {faces.map((face, i) => (
        <motion.div
          key={i}
          className={`${styles.face} ${i === 1 ? styles.back : ''}`}
          aria-hidden={turns && i !== showing ? true : undefined}
          // Reduced motion: no turning, the faces crossfade.
          animate={reduced ? { opacity: i === showing ? 1 : 0 } : undefined}
          transition={{ duration: s }}
          data-reduced={reduced || undefined}
        >
          {face}
        </motion.div>
      ))}
    </motion.div>
  );

  return (
    <motion.div
      className={styles.wrap}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0, transition: { duration: s } }}
      exit={{ opacity: 0, transition: { duration: readMs('--margin-out-ms') / 1000 } }}
    >
      {turns ? (
        // Tapping anywhere on the card turns it (a touch nicety); the button below is the real control,
        // and its visible text is its name.
        <div className={styles.turn} onClick={() => setFlipped((f) => !f)}>
          {body}
        </div>
      ) : (
        body
      )}
      {turns && (
        <button type="button" className={styles.hint} onClick={() => setFlipped((f) => !f)}>
          see the {names[flipped ? 0 : 1]} ↻
        </button>
      )}
    </motion.div>
  );
}

function Intro({ lines, text }: { lines: string[]; text: string }) {
  return (
    <div className={`${styles.intro} ${styles.paperCard}`}>
      <p className={styles.introText}>{text}</p>
      <p className={styles.introMeta}>{lines.join(' · ')}</p>
    </div>
  );
}

function Outro({ message, links }: { message: string; links: { label: string; href: string }[] }) {
  return (
    <div className={`${styles.intro} ${styles.paperCard}`}>
      <p className={styles.outro}>{message}</p>
      <ul className={styles.links}>
        {links.map((l) => (
          <li key={l.href}>
            <a href={l.href}>{l.label}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
