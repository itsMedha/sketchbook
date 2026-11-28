import { createContext, useContext } from 'react';

export interface MarginsContextValue {
  /** settledKey of the view whose notes have finished writing on */
  doneKey: string | null;
  markDone: (key: string) => void;
}

export const MarginsContext = createContext<MarginsContextValue>({ doneKey: null, markDone: () => {} });

export function useMargins(): MarginsContextValue {
  return useContext(MarginsContext);
}
