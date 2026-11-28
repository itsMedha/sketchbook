import { useCallback } from 'react';
import { lastView } from '../state/bookMachine';
import { useBook } from '../state/useBook';

/** Forward / back flips shared by the buttons, the page click zones and the keyboard. */
export function useFlipActions() {
  const { state, dispatch, removeBand } = useBook();
  const view = state.spread;
  const canPrev = state.bandOff && view > 0;
  // With the band on, "next" is still allowed: it pulls the band off first.
  const canNext = view < lastView(state);

  const next = useCallback(() => {
    if (!state.bandOff) {
      if (removeBand.current) removeBand.current();
      else {
        dispatch({ type: 'BAND_REMOVED' });
        dispatch({ type: 'OPEN' });
      }
      return;
    }
    dispatch({ type: 'FLIP_START', dir: 'fwd', source: 'click' });
  }, [state.bandOff, dispatch, removeBand]);

  const prev = useCallback(() => {
    dispatch({ type: 'FLIP_START', dir: 'back', source: 'click' });
  }, [dispatch]);

  return { next, prev, canNext, canPrev };
}
