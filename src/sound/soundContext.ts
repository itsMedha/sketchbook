import { createContext, useContext } from 'react';
import type { SoundName } from './soundChoice';

export interface SoundContextValue {
  enabled: boolean;
  toggle: () => void;
  play: (name: SoundName) => void;
}

export const SoundContext = createContext<SoundContextValue>({
  enabled: false,
  toggle: () => {},
  play: () => {},
});

export function useSound(): SoundContextValue {
  return useContext(SoundContext);
}
