import { createContext, useContext, type Dispatch } from 'react';
import type { Book, Leaf } from '../content/types';
import type { Action, BookState } from './bookMachine';

export interface BookContextValue {
  book: Book;
  leaves: Leaf[];
  state: BookState;
  dispatch: Dispatch<Action>;
}

export const BookContext = createContext<BookContextValue | null>(null);

export function useBook(): BookContextValue {
  const value = useContext(BookContext);
  if (!value) throw new Error('useBook must be used inside <BookProvider>');
  return value;
}
