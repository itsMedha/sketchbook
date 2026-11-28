import { useCallback } from 'react';
import { flipTarget } from '../state/bookMachine';
import { useBook } from '../state/useBook';

/**
 * Go to a spread view as a navigation (grid, timeline, title): it adds a browser history entry, so Back returns.
 * `instant` lands at once with no flips (the grid); otherwise it's an animated jump.
 */
export function useNavigate() {
  const { state, dispatch, pushNext, fromSpread } = useBook();
  const target = flipTarget(state);
  const bandOff = state.bandOff;

  return useCallback(
    (spreadView: number, { instant = false }: { instant?: boolean } = {}) => {
      const view = fromSpread(spreadView);
      if (view === target) return;
      pushNext.current = true;
      if (instant) {
        dispatch({ type: 'GOTO', to: view });
        return;
      }
      if (!bandOff) dispatch({ type: 'BAND_REMOVED' });
      dispatch({ type: 'JUMP', to: view });
    },
    [target, bandOff, dispatch, pushNext, fromSpread],
  );
}
