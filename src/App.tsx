import { useCallback, useRef, type CSSProperties } from 'react';
import { Book } from './components/Book/Book';
import { ClosedBook } from './components/Cover/ClosedBook';
import { Desk } from './components/Desk/Desk';
import { DeskLayout } from './components/Desk/DeskLayout';
import { PhoneDesk } from './components/Phone/PhoneDesk';
import { PhoneHeader } from './components/Phone/PhoneHeader';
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
import { book } from './content/book';
import { spreadCount } from './content/derive';
import { useBookSize } from './hooks/useBookSize';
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

export default function App({ initialView }: { initialView?: number }) {
  // Below 1000px the book shows one page at a time (PLAN.md 10). Switching modes remounts the book at
  // the same spread (and keeps the band on if it was).
  const mode = useMediaQuery('(max-width: 999.98px)') ? 'single' : 'spread';
  // Desktop (layout v3) lives on the scaled 1440×810 design stage.
  const desk = mode === 'spread';
  const box = useDesignStage();
  // Phones size the book from the window; the desk sizes it from the stage (DeskLayout).
  const { pageW, pageH } = useBookSize(book.aspectRatio);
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
            {desk ? (
              <Desk box={box}>
                <DeskLayout
                  aria-label={`${book.title}, ${book.volume}`}
                  s={box.s}
                  deepLink={initialView === undefined && first.current !== undefined}
                />
              </Desk>
            ) : (
              <PhoneDesk>
                <Stage
                  aria-label={`${book.title}, ${book.volume}`}
                  style={vars}
                  deepLink={initialView === undefined && first.current !== undefined}
                  top={<PhoneHeader title={`${book.title}, ${book.volume}`} />}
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
              </PhoneDesk>
            )}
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
