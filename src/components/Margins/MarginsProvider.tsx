import { useMemo, useState, type ReactNode } from 'react';
import { MarginsContext } from './marginsContext';

/** Lets the notes tell the arrows "writing finished" for a given settled view. */
export function MarginsProvider({ children }: { children: ReactNode }) {
  const [doneKey, setDoneKey] = useState<string | null>(null);
  const value = useMemo(() => ({ doneKey, markDone: setDoneKey }), [doneKey]);
  return <MarginsContext.Provider value={value}>{children}</MarginsContext.Provider>;
}
