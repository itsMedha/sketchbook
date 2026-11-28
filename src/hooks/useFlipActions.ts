import { useCallback } from 'react';
import { lastView } from '../state/bookMachine';
import { useBook } from '../state/useBook';

/** Forward / back flips shared by the buttons, the page click zones and the keyboard. */
export function useFlipActions() {
  const { state, dispatch } = useBook();
  const view = state.spread;
  const canPrev = state.bandOff && view > 0;
  const canNext = view < lastView(state);

  const next = useCallback(() => {
    // Phase 1–2 stand-in: the elastic band arrives in Phase 3. Until then, "next" takes it off.
    if (!state.bandOff) dispatch({ type: 'BAND_REMOVED' });
    dispatch({ type: 'FLIP_START', dir: 'fwd', source: 'click' });
  }, [state.bandOff, dispatch]);

  const prev = useCallback(() => {
    dispatch({ type: 'FLIP_START', dir: 'back', source: 'click' });
  }, [dispatch]);

  return { next, prev, canNext, canPrev };
}
