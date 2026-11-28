import { useEffect, type RefObject } from 'react';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Where Tab / Shift+Tab goes from `index` among `count` focusable elements, wrapping round. Pure. */
export function nextFocusIndex(index: number, count: number, backwards: boolean): number {
  if (count <= 0) return -1;
  if (index < 0) return backwards ? count - 1 : 0;
  return (index + (backwards ? -1 : 1) + count) % count;
}

/**
 * While mounted: focuses `initial` (or the first focusable element) inside `ref`, keeps Tab cycling
 * inside it, calls `onEscape` on Esc, and on unmount hands focus to `returnTo()`.
 */
export function useFocusTrap(
  ref: RefObject<HTMLElement | null>,
  {
    initial,
    returnTo,
    onEscape,
  }: { initial?: string; returnTo?: () => HTMLElement | null; onEscape?: () => void },
) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const focusables = () => [...root.querySelectorAll<HTMLElement>(FOCUSABLE)];
    const first = (initial && root.querySelector<HTMLElement>(initial)) || focusables()[0];
    first?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onEscape?.();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = focusables();
      const i = items.indexOf(document.activeElement as HTMLElement);
      const next = items[nextFocusIndex(i, items.length, e.shiftKey)];
      if (next) {
        e.preventDefault();
        next.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      returnTo?.()?.focus({ preventScroll: true });
    };
    // Set up once per mount: the overlay owns focus for as long as it's open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
