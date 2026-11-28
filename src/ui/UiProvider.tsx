import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { UiContext, type Overlay } from './uiContext';

/** How long a toast stays up. */
const TOAST_MS = 2200;

/** Which overlay is open (grid / lightbox) and the current toast. */
export function UiProvider({ children }: { children: ReactNode }) {
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const showToast = useCallback((message: string) => {
    clearTimeout(timer.current);
    setToast({ id: Date.now(), message });
    timer.current = setTimeout(() => setToast(null), TOAST_MS);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  const value = useMemo(
    () => ({
      overlay,
      openOverlay: setOverlay,
      closeOverlay: () => setOverlay(null),
      toast,
      showToast,
    }),
    [overlay, toast, showToast],
  );
  return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
}
