import { useReducedMotion } from 'motion/react';
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useFlipController } from '../../hooks/useFlipController';
import { useKeyboard } from '../../hooks/useKeyboard';
import { flipTarget, lastView } from '../../state/bookMachine';
import { useBook } from '../../state/useBook';
import { bookShift, viewKind } from '../../state/view';
import { useUi } from '../../ui/uiContext';
import { ElasticBand } from '../Cover/ElasticBand';
import styles from './Book.module.css';
import { CastShadow } from './CastShadow';
import { CrossfadeGhost, type Ghost } from './CrossfadeGhost';
import { HitZones } from './HitZones';
import { Leaf } from './Leaf';
import { SpineShade } from './SpineShade';
import { StackEdges } from './StackEdges';

interface BookProps {
  pageW: number;
  pageH: number;
  /**
   * Layout v3: the desk scale (on phones, pageW / 289). The book gets its blue frame and the v3 cover and band;
   * the open spread on desktop also loads the -2000 images.
   */
  deskScale?: number;
}

export function Book({ pageW, pageH, deskScale }: BookProps) {
  const desk = deskScale !== undefined;
  const { book, leaves, state, dispatch, mode, toSpread } = useBook();
  const single = mode === 'single';
  const ref = useRef<HTMLElement>(null);
  const { angle, liveLeaf, zoneHandlers, next, prev, canNext, canPrev } = useFlipController(ref);
  const { overlay, openOverlay } = useUi();
  const reduced = useReducedMotion() ?? false;

  useKeyboard(
    overlay
      ? {}
      : {
          ArrowRight: () => canNext && next(),
          ArrowLeft: () => canPrev && prev(),
          // Home / End: the front and back covers (PLAN.md 11).
          Home: () => {
            if (state.bandOff) dispatch({ type: 'JUMP', to: 0 });
          },
          End: () => {
            if (!state.bandOff) dispatch({ type: 'BAND_REMOVED' });
            dispatch({ type: 'JUMP', to: lastView(state) });
          },
        },
  );

  const view = state.spread;
  const kind = viewKind(view, state.openCount);
  // Re-centre along with a click/key flip that opens or closes the book. A drag re-centres once it lands.
  // A single page never shifts.
  const shiftView = state.flip && state.flip.source !== 'drag' ? flipTarget(state) : view;
  const shiftKind = viewKind(shiftView, state.openCount);
  const shift = single ? 0 : bookShift(shiftView, state.openCount);
  const n = leaves.length;
  const coverAlts = {
    front: `${book.title}, front cover`,
    back: `${book.title}, back cover`,
  };

  // Reduced motion: no turning. The book lands at once and a snapshot of the old pages fades out on top.
  const [ghost, setGhost] = useState<Ghost | null>(null);
  useLayoutEffect(() => {
    const flip = state.flip;
    if (!reduced || !flip || flip.source === 'drag') return;
    const v = state.spread;
    setGhost({
      id: `${v}-${flip.dir}-${Date.now()}`,
      left: single ? null : (leaves[v - 1]?.back ?? null),
      right: leaves[v]?.front ?? null,
      shift: single ? 0 : bookShift(v, state.openCount),
    });
    // Only when a flip starts; the snapshot uses the view it started from.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.flip]);

  let shadow = 'both';
  if (single) shadow = 'single';
  else if (shiftKind === 'closed-front') shadow = 'right';
  else if (shiftKind === 'closed-back') shadow = 'left';

  return (
    <section
      ref={ref}
      className={styles.book}
      aria-roledescription="book"
      aria-label={`${book.title}, ${book.volume}`}
      data-mode={mode}
      data-desk={desk || undefined}
      data-frame={desk && shiftKind === 'open' ? 'shown' : undefined}
      data-view={view}
      data-spread={toSpread(view)}
      data-kind={kind}
      data-flipping={state.flip ? state.flip.source : undefined}
      data-shadow={shadow}
      style={
        {
          transform: `translateX(calc(${shift} * var(--page-w)))`,
          '--leaf-left': single ? '0px' : '50%',
        } as CSSProperties
      }
      onTouchStart={(e) => {
        // Pinch on a page (phones) opens the zoomable lightbox.
        if (single && e.touches.length >= 2 && kind === 'open' && !overlay) openOverlay('lightbox');
      }}
    >
      {desk ? (
        // v3: the open book's blue cloth border (the cover's turn-ins) with its shadow; hidden when closed
        <div className={styles.frame} aria-hidden data-testid="book-frame" />
      ) : (
        <>
          <div className={`${styles.shadow} ${styles.shadowLeft}`} aria-hidden />
          <div className={`${styles.shadow} ${styles.shadowRight}`} aria-hidden />
          {!single && <StackEdges side="left" pagesOnSide={view} totalPages={n} />}
          <StackEdges side="right" pagesOnSide={n - view} totalPages={n} />
        </>
      )}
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
            largest={desk && !single}
            angle={angle}
            live={leaf.index === liveLeaf}
          />
        ))}
        {liveLeaf !== null && <CastShadow angle={angle} zIndex={n + 9} single={single} />}
        {ghost && (
          <CrossfadeGhost
            key={ghost.id}
            ghost={ghost}
            offset={ghost.shift - shift}
            paper={book.paper}
            coverAlts={coverAlts}
            pageW={pageW}
            zIndex={n + 20}
            onDone={() => setGhost(null)}
          />
        )}
      </div>
      {kind === 'open' && !single && <SpineShade />}
      <HitZones
        zoneHandlers={zoneHandlers}
        canPrev={canPrev}
        canNext={canNext && state.bandOff}
        single={single}
      />
      {view === 0 && !state.bandOff && <ElasticBand pageH={pageH} scale={deskScale} enter={state.bandBack} />}
    </section>
  );
}
