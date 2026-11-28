import type { CSSProperties } from 'react';
import { Book } from './components/Book/Book';
import { PrevNext } from './components/Book/PrevNext';
import { ClosedBook } from './components/Cover/ClosedBook';
import { OpenHint } from './components/Cover/OpenHint';
import { DateLine } from './components/Margins/DateLine';
import { LeftMargin, RightMargin } from './components/Margins/Margins';
import { MarginsProvider } from './components/Margins/MarginsProvider';
import { NoteArrows } from './components/Margins/NoteArrows';
import { Stage } from './components/Stage/Stage';
import { TopBar } from './components/TopBar/TopBar';
import { book } from './content/book';
import { useBookSize } from './hooks/useBookSize';
import { BookProvider } from './state/BookContext';
import styles from './App.module.css';

export default function App({ initialView }: { initialView?: number }) {
  const { pageW, pageH } = useBookSize(book.aspectRatio);
  const vars = { '--page-w': `${pageW}px`, '--page-h': `${pageH}px` } as CSSProperties;

  return (
    <BookProvider book={book} initialView={initialView}>
      <MarginsProvider>
        <Stage
          aria-label={`${book.title}, ${book.volume}`}
          style={vars}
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
              <div className={styles.controls}>
                <PrevNext position="prev" />
                <PrevNext position="next" />
              </div>
            </>
          }
        >
          <NoteArrows />
        </Stage>
      </MarginsProvider>
    </BookProvider>
  );
}
