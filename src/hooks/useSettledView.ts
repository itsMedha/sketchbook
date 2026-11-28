import { useBook } from '../state/useBook';

/**
 * The spread view the margins should describe. `null` while a click / key / jump flip is running, so the old
 * content leaves as the flip starts and the new content arrives only once it lands. During a drag the
 * current view stays until the drag lands (a cancelled drag doesn't rewrite the same notes).
 */
export function useSettledView(): number | null {
  const { state, toSpread } = useBook();
  if (state.flip && state.flip.source !== 'drag') return null;
  return toSpread(state.spread);
}

/** Key for "the margin content of this settled view". */
export function settledKey(view: number): string {
  return `view-${view}`;
}
