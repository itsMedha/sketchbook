import { useCallback, useEffect, useState } from 'react';
import { initialTheme, readStoredTheme, writeStoredTheme, type Theme } from '../state/theme';

function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function prefersDark(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

/**
 * The day/night theme on `html[data-theme]`. index.html already set it before the first paint; this keeps
 * React in step, and remembers an explicit choice.
 */
export function useTheme(): { theme: Theme; toggle: () => void } {
  const [theme, setTheme] = useState<Theme>(() => initialTheme(readStoredTheme(storage()), prefersDark()));

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggle = useCallback(() => {
    setTheme((t) => {
      const next: Theme = t === 'dark' ? 'light' : 'dark';
      writeStoredTheme(storage(), next);
      return next;
    });
  }, []);

  return { theme, toggle };
}
