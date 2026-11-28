import type { CSSProperties } from 'react';
import { Book } from './components/Book/Book';
import { ClosedBook } from './components/Cover/ClosedBook';
import { OpenHint } from './components/Cover/OpenHint';
import { GridView } from './components/GridView/GridView';
import { Lightbox } from './components/Lightbox/Lightbox';
import { DateLine } from './components/Margins/DateLine';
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
import { useBookSize } from './hooks/useBookSize';
import { initialViewFromLocation, useHashRoute } from './hooks/useHashRoute';
import { useKeyboard } from './hooks/useKeyboard';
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
  const { pageW, pageH } = useBookSize(book.aspectRatio);
  const vars = { '--page-w': `${pageW}px`, '--page-h': `${pageH}px` } as CSSProperties;
  const start = initialView ?? initialViewFromLocation(spreadCount(book));

  return (
    <BookProvider book={book} initialView={start}>
      <UiProvider>
        <SoundProvider>
          <MarginsProvider>
            <Shortcuts />
            <Stage
              aria-label={`${book.title}, ${book.volume}`}
              style={vars}
              deepLink={initialView === undefined && start !== undefined}
              top={<TopBar />}
              left={<LeftMargin />}
              right={<RightMargin />}
              centre={
                <>
                  <DateLine />
                  <ClosedBook>
                    <Book pageW={pageW} pageH={pageH} />
                  </ClosedBook>
                  <OpenHint />
                  <Timeline />
                  <Toolbar />
                </>
              }
            >
              <NoteArrows />
            </Stage>
            <GridView />
            <Lightbox />
            <Toast />
          </MarginsProvider>
        </SoundProvider>
      </UiProvider>
    </BookProvider>
  );
}
