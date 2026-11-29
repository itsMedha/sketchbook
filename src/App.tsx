import { useCallback, useRef, type CSSProperties, type ReactNode } from 'react';
import { Book } from './components/Book/Book';
import { ClosedBook } from './components/Cover/ClosedBook';
import { Desk } from './components/Desk/Desk';
import { OpenHint } from './components/Cover/OpenHint';
import { GridView } from './components/GridView/GridView';
import { Lightbox } from './components/Lightbox/Lightbox';
import { LiveAnnouncer } from './components/LiveAnnouncer/LiveAnnouncer';
import { MobileCard } from './components/MobileCard/MobileCard';
import { LeftMargin, RightMargin } from './components/Margins/Margins';
import { MarginsProvider } from './components/Margins/MarginsProvider';
import { NoteArrows } from './components/Margins/NoteArrows';
import { Stage } from './components/Stage/Stage';
import { Timeline } from './components/Timeline/Timeline';
import { Toast } from './components/Toast/Toast';
import { Toolbar } from './components/Toolbar/Toolbar';
import { TopBar } from './components/TopBar/TopBar';
import { book } from './content/book';
import { spreadCount } from './content/derive';
import { computeBookSize } from './hooks/bookSize';
import { useBookSize } from './hooks/useBookSize';
import type { StageBox } from './hooks/designStage';
import { useDesignStage } from './hooks/useDesignStage';
import { initialViewFromLocation, useHashRoute } from './hooks/useHashRoute';
import { useKeyboard } from './hooks/useKeyboard';
import { useMediaQuery } from './hooks/useMediaQuery';
import { SoundProvider } from './sound/SoundProvider';
import { useSound } from './sound/soundContext';
import { BookProvider } from './state/BookContext';
import { useBook } from './state/useBook';
import { viewKind } from './state/view';
import { UiProvider } from './ui/UiProvider';
import { useUi } from './ui/uiContext';

/** URL ↔ book, and the app-wide shortcuts: G grid, Z zoom, M sound (Esc is handled by each overlay). */
function Shortcuts() {
  useHashRoute();
  const { state } = useBook();
  const { overlay, openOverlay, closeOverlay } = useUi();
  const sound = useSound();
  const open = viewKind(state.spread, state.openCount) === 'open';
  useKeyboard({
    g: () => (overlay === 'grid' ? closeOverlay() : openOverlay('grid')),
    z: () => {
      if (open && overlay !== 'lightbox') openOverlay('lightbox');
    },
    m: sound.toggle,
  });
  return null;
}

/** Desktop: the layout sits on the v3 desk. Phones: as before. */
function DeskOrNot({ desk, box, children }: { desk: boolean; box: StageBox; children: ReactNode }) {
  return desk ? <Desk box={box}>{children}</Desk> : <>{children}</>;
}

export default function App({ initialView }: { initialView?: number }) {
  // Below 1000px the book shows one page at a time (PLAN.md 10). Switching modes remounts the book at
  // the same spread (and keeps the band on if it was).
  const mode = useMediaQuery('(max-width: 999.98px)') ? 'single' : 'spread';
  // Desktop (layout v3) lives on the scaled 1440×810 design stage.
  const desk = mode === 'spread';
  const box = useDesignStage();
  const windowSize = useBookSize(book.aspectRatio);
  // Phase 8 step 1: the current layout sits inside the stage, sized to it. Step 2 replaces this with the
  // v3 page size (289 × 438 stage px).
  const { pageW, pageH } = desk ? computeBookSize(box.width, box.height, book.aspectRatio) : windowSize;
  const vars = { '--page-w': `${pageW}px`, '--page-h': `${pageH}px` } as CSSProperties;
  const first = useRef(initialView ?? initialViewFromLocation(spreadCount(book)));
  const place = useRef<{ view: number; bandOff: boolean } | null>(null);
  const onSettle = useCallback((view: number, bandOff: boolean) => {
    place.current = { view, bandOff };
  }, []);
  const start = place.current ? (place.current.bandOff ? place.current.view : undefined) : first.current;

  return (
    <BookProvider key={mode} book={book} mode={mode} initialView={start} onSettle={onSettle}>
      <UiProvider>
        <SoundProvider>
          <MarginsProvider>
            <Shortcuts />
            <DeskOrNot desk={desk} box={box}>
              <Stage
                aria-label={`${book.title}, ${book.volume}`}
                style={vars}
                onDesk={desk}
                deepLink={initialView === undefined && first.current !== undefined}
                top={<TopBar />}
                left={<LeftMargin />}
                right={<RightMargin />}
                centre={
                  <>
                    <ClosedBook>
                      <Book pageW={pageW} pageH={pageH} />
                    </ClosedBook>
                    <OpenHint />
                    <MobileCard />
                    <Timeline />
                    <Toolbar />
                  </>
                }
              >
                <NoteArrows />
              </Stage>
            </DeskOrNot>
            <GridView />
            <Lightbox />
            <Toast />
            <LiveAnnouncer />
          </MarginsProvider>
        </SoundProvider>
      </UiProvider>
    </BookProvider>
  );
}
