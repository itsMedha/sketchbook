import { createContext, useContext } from 'react';

/** True inside the v3 desk or the phone's v3 layout: shared controls (toolbar, timeline) take their v3 look. */
export const DeskContext = createContext(false);

export function useOnDesk(): boolean {
  return useContext(DeskContext);
}
