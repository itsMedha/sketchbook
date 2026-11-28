import { useMemo, useReducer, useRef, type ReactNode } from 'react';
import { deriveLeaves, spreadCount } from '../content/derive';
import type { Book } from '../content/types';
import { BookContext } from './useBook';
import { bookReducer, createBookState } from './bookMachine';

interface BookProviderProps {
  book: Book;
  /** start at this view with the band already off (tests, and later the hash route) */
  initialView?: number;
  children: ReactNode;
}

export function BookProvider({ book, initialView, children }: BookProviderProps) {
  const leaves = useMemo(() => deriveLeaves(book), [book]);
  const [state, dispatch] = useReducer(bookReducer, undefined, () =>
    createBookState(spreadCount(book), initialView),
  );

  const removeBand = useRef<(() => void) | null>(null);
  const pushNext = useRef(false);

  const value = useMemo(
    () => ({ book, leaves, state, dispatch, removeBand, pushNext }),
    [book, leaves, state],
  );
  return <BookContext.Provider value={value}>{children}</BookContext.Provider>;
}
