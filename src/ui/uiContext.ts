import { createContext, useContext } from 'react';

export type Overlay = 'grid' | 'lightbox';

export interface UiContextValue {
  overlay: Overlay | null;
  openOverlay: (overlay: Overlay) => void;
  closeOverlay: () => void;
  toast: { id: number; message: string } | null;
  showToast: (message: string) => void;
}

export const UiContext = createContext<UiContextValue>({
  overlay: null,
  openOverlay: () => {},
  closeOverlay: () => {},
  toast: null,
  showToast: () => {},
});

export function useUi(): UiContextValue {
  return useContext(UiContext);
}
