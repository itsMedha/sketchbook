import { useRef } from 'react';
import { useFlipController } from '../../hooks/useFlipController';
import { useKeyboard } from '../../hooks/useKeyboard';
import { useUi } from '../../ui/uiContext';
import { ElasticBand } from '../Cover/ElasticBand';
import { flipTarget } from '../../state/bookMachine';
import { useBook } from '../../state/useBook';
import { bookShift, viewKind } from '../../state/view';
import styles from './Book.module.css';
import { CastShadow } from './CastShadow';
import { HitZones } from './HitZones';
import { Leaf } from './Leaf';
import { SpineShade } from './SpineShade';
import { StackEdges } from './StackEdges';

interface BookProps {
  pageW: number;
  pageH: number;
}

export function Book({ pageW, pageH }: BookProps) {
  const { book, leaves, state } = useBook();
  const ref = useRef<HTMLElement>(null);
  const { angle, liveLeaf, zoneHandlers, next, prev, canNext, canPrev } = useFlipController(ref);
  const { overlay } = useUi();
  useKeyboard(overlay ? {} : { ArrowRight: () => canNext && next(), ArrowLeft: () => canPrev && prev() });

  const view = state.spread;
  const kind = viewKind(view, state.openCount);
  // Re-centre along with a click/key flip that opens or closes the book. A drag re-centres once it lands.
  const shiftView = state.flip && state.flip.source !== 'drag' ? flipTarget(state) : view;
  const shiftKind = viewKind(shiftView, state.openCount);
  const n = leaves.length;
  const coverAlts = {
    front: `${book.title}, front cover`,
    back: `${book.title}, back cover`,
  };

  return (
    <section
      ref={ref}
      className={styles.book}
      aria-roledescription="book"
      aria-label={`${book.title}, ${book.volume}`}
      data-view={view}
      data-kind={kind}
      data-flipping={state.flip ? state.flip.source : undefined}
      data-shadow={shiftKind === 'closed-front' ? 'right' : shiftKind === 'closed-back' ? 'left' : 'both'}
      style={{ transform: `translateX(calc(${bookShift(shiftView, state.openCount)} * var(--page-w)))` }}
    >
      <div className={`${styles.shadow} ${styles.shadowLeft}`} aria-hidden />
      <div className={`${styles.shadow} ${styles.shadowRight}`} aria-hidden />
      <StackEdges side="left" pagesOnSide={view} totalPages={n} />
      <StackEdges side="right" pagesOnSide={n - view} totalPages={n} />
      <div className={styles.leaves}>
        {leaves.map((leaf) => (
          <Leaf
            key={leaf.index}
            leaf={leaf}
            view={view}
            leafCount={n}
            paper={book.paper}
            coverAlts={coverAlts}
            pageW={pageW}
            angle={angle}
            live={leaf.index === liveLeaf}
          />
        ))}
        {liveLeaf !== null && <CastShadow angle={angle} zIndex={n + 9} />}
      </div>
      {kind === 'open' && <SpineShade />}
      <HitZones zoneHandlers={zoneHandlers} canPrev={canPrev} canNext={canNext && state.bandOff} />
      {view === 0 && !state.bandOff && <ElasticBand pageH={pageH} />}
    </section>
  );
}
