import { useCallback } from 'react';
import { useUi } from '../ui/uiContext';

/** Share the current spread: the system share sheet where there is one, otherwise copy the link. */
export function useShare(title: string) {
  const { showToast } = useUi();
  return useCallback(async () => {
    const url = window.location.href;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, url });
        return;
      } catch (err) {
        // Cancelling the sheet is fine; anything else falls back to copying.
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      showToast('link copied');
    } catch {
      showToast("couldn't copy the link");
    }
  }, [title, showToast]);
}
