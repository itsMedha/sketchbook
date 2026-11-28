import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  SOUND_FILES,
  pickFile,
  playbackRate,
  readSoundSetting,
  writeSoundSetting,
  type SoundName,
} from './soundChoice';
import { SoundContext } from './soundContext';

const BASE = `${import.meta.env.BASE_URL}sounds/`;

function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/**
 * Paper sounds (PLAN.md 9.11). Off by default, remembered in localStorage. Never plays before the first
 * user gesture. Only ever plays when switched on, so reduced-motion visitors hear nothing unless they ask.
 * Files are preloaded once sound is on; a missing or blocked file is silently skipped.
 */
export function SoundProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(() => readSoundSetting(storage()));
  const gestured = useRef(false);
  const cache = useRef(new Map<string, HTMLAudioElement>());

  useEffect(() => {
    const mark = () => {
      gestured.current = true;
    };
    window.addEventListener('pointerdown', mark, { capture: true, once: true });
    window.addEventListener('keydown', mark, { capture: true, once: true });
    return () => {
      window.removeEventListener('pointerdown', mark, { capture: true });
      window.removeEventListener('keydown', mark, { capture: true });
    };
  }, []);

  const audio = useCallback((file: string): HTMLAudioElement | null => {
    if (typeof Audio === 'undefined') return null;
    let a = cache.current.get(file);
    if (!a) {
      a = new Audio(BASE + file);
      a.preload = 'auto';
      cache.current.set(file, a);
    }
    return a;
  }, []);

  // Preload everything once sound is on.
  useEffect(() => {
    if (!enabled) return;
    for (const files of Object.values(SOUND_FILES)) for (const f of files) audio(f);
  }, [enabled, audio]);

  const play = useCallback(
    (name: SoundName) => {
      if (!enabled || !gestured.current) return;
      const a = audio(pickFile(name, Math.random()));
      if (!a) return;
      try {
        a.currentTime = 0;
        a.playbackRate = playbackRate(name, Math.random());
        const p = a.play() as Promise<void> | undefined;
        p?.catch(() => {});
      } catch {
        // no audio support (or the file failed): stay silent
      }
    },
    [enabled, audio],
  );

  const toggle = useCallback(() => {
    setEnabled((on) => {
      writeSoundSetting(storage(), !on);
      return !on;
    });
  }, []);

  const value = useMemo(() => ({ enabled, toggle, play }), [enabled, toggle, play]);
  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}
