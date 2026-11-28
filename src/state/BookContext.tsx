import { useEffect, useMemo, useReducer, useRef, type ReactNode } from 'react';
import { deriveLeaves, spreadCount } from '../content/derive';
import { mobileLeaves, mobilePages, pageToSpread, spreadToPage } from '../content/mobile';
import type { Book } from '../content/types';
import { bookReducer, createBookState } from './bookMachine';
import { BookContext, type BookMode } from './useBook';

interface BookProviderProps {
  book: Book;
  mode?: BookMode;
  /** start at this spread view with the band already off (deep links, tests, switching modes) */
  initialView?: number;
  /** told where the book rests (in spread views), so a mode switch can keep the place */
  onSettle?: (spreadView: number, bandOff: boolean) => void;
  children: ReactNode;
}

const identity = (v: number) => v;

export function BookProvider({ book, mode = 'spread', initialView, onSettle, children }: BookProviderProps) {
  const layout = useMemo(() => {
    if (mode === 'spread') {
      // Spreads: the back cover shows once every leaf is turned, so the last view = leaves.length.
      const leaves = deriveLeaves(book);
      return { leaves, openCount: leaves.length - 1, toSpread: identity, fromSpread: identity };
    }
    const pages = mobilePages(book);
    // Single pages: the back cover is the last page, still unturned, so the last view = pages.length - 1.
    return {
      leaves: mobileLeaves(pages),
      openCount: pages.length - 2,
      toSpread: (v: number) => pageToSpread(pages, v),
      fromSpread: (v: number) => spreadToPage(pages, v),
    };
  }, [book, mode]);

  const [state, dispatch] = useReducer(bookReducer, undefined, () =>
    createBookState(layout.openCount, initialView === undefined ? undefined : layout.fromSpread(initialView)),
  );

  const removeBand = useRef<(() => void) | null>(null);
  const pushNext = useRef(false);

  const settled = state.flip ? null : state.spread;
  useEffect(() => {
    if (settled !== null) onSettle?.(layout.toSpread(settled), state.bandOff);
  }, [settled, state.bandOff, layout, onSettle]);

  const value = useMemo(
    () => ({
      book,
      mode,
      leaves: layout.leaves,
      state,
      dispatch,
      toSpread: layout.toSpread,
      fromSpread: layout.fromSpread,
      spreadOpenCount: spreadCount(book),
      removeBand,
      pushNext,
    }),
    [book, mode, layout, state],
  );
  return <BookContext.Provider value={value}>{children}</BookContext.Provider>;
}
