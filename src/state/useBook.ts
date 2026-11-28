import { createContext, useContext, type Dispatch, type MutableRefObject } from 'react';
import type { Book, Leaf } from '../content/types';
import type { Action, BookState } from './bookMachine';

/** 'spread': two pages side by side (desktop). 'single': one page at a time (phones, PLAN.md 10). */
export type BookMode = 'spread' | 'single';

export interface BookContextValue {
  book: Book;
  mode: BookMode;
  /** the leaves the machine turns: physical sheets (spread) or one page each (single) */
  leaves: Leaf[];
  /** machine state; `state.spread` is a view over `leaves` (a page index in single mode) */
  state: BookState;
  dispatch: Dispatch<Action>;
  /** machine view → spread view (identity in spread mode). URL, margins, timeline… speak in spreads. */
  toSpread: (view: number) => number;
  /** spread view → machine view */
  fromSpread: (spreadView: number) => number;
  /** number of open spreads, whatever the mode */
  spreadOpenCount: number;
  /** set by the ElasticBand while it is on the cover: plays the snap-off, then removes the band and opens */
  removeBand: MutableRefObject<(() => void) | null>;
  /** set before a navigation (grid, timeline, title) so the next URL update adds a history entry */
  pushNext: MutableRefObject<boolean>;
}

export const BookContext = createContext<BookContextValue | null>(null);

export function useBook(): BookContextValue {
  const value = useContext(BookContext);
  if (!value) throw new Error('useBook must be used inside <BookProvider>');
  return value;
}
