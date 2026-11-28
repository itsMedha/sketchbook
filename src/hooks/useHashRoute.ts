import { useEffect, useRef } from 'react';
import { flipTarget } from '../state/bookMachine';
import { formatHash, parseHash } from '../state/route';
import { useBook } from '../state/useBook';

/** The view a page load should start at: a deep link, or undefined for the closed cover with its band. */
export function initialViewFromLocation(openCount: number): number | undefined {
  if (typeof window === 'undefined') return undefined;
  const view = parseHash(window.location.hash, openCount);
  return view && view > 0 ? view : undefined;
}

function sameHash(current: string, next: string): boolean {
  const bare = (h: string) => (h === '' || h === '#' ? '#/' : h);
  return bare(current) === bare(next);
}

/**
 * Keeps the URL hash and the book in step (PLAN.md 9.10).
 * - When the book settles on a view, the hash follows: replaceState for flips, pushState after a
 *   navigation (grid, timeline, title) so Back works sensibly.
 * - Back / Forward or a typed hash jump the book there (taking the band off if needed).
 */
export function useHashRoute() {
  const { state, dispatch, pushNext, toSpread, fromSpread, spreadOpenCount } = useBook();
  const settled = state.flip ? null : state.spread;
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  });

  // book → URL
  useEffect(() => {
    if (settled === null) return;
    const hash = formatHash(toSpread(settled), spreadOpenCount);
    const push = pushNext.current;
    pushNext.current = false;
    if (sameHash(window.location.hash, hash)) return;
    if (push) window.history.pushState(null, '', hash);
    else window.history.replaceState(window.history.state, '', hash);
  }, [settled, toSpread, spreadOpenCount, pushNext]);

  // URL → book
  useEffect(() => {
    const onNavigate = () => {
      const s = stateRef.current;
      const spreadView = parseHash(window.location.hash, spreadOpenCount);
      if (spreadView === null) return;
      const view = fromSpread(spreadView);
      if (view === flipTarget(s)) return;
      if (!s.bandOff && view > 0) dispatch({ type: 'BAND_REMOVED' });
      dispatch({ type: 'JUMP', to: view });
    };
    window.addEventListener('popstate', onNavigate);
    window.addEventListener('hashchange', onNavigate);
    return () => {
      window.removeEventListener('popstate', onNavigate);
      window.removeEventListener('hashchange', onNavigate);
    };
  }, [dispatch, fromSpread, spreadOpenCount]);
}
