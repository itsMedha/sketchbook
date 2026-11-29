import { createContext, useContext } from 'react';

/** True inside the desktop v3 desk: shared controls (toolbar, timeline) take their v3 look there. */
export const DeskContext = createContext(false);

export function useOnDesk(): boolean {
  return useContext(DeskContext);
}
