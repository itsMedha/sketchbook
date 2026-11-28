import { createContext, useContext, type Dispatch, type MutableRefObject } from 'react';
import type { Book, Leaf } from '../content/types';
import type { Action, BookState } from './bookMachine';

export interface BookContextValue {
  book: Book;
  leaves: Leaf[];
  state: BookState;
  dispatch: Dispatch<Action>;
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
