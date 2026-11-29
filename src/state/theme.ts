/** Day / night theme (LAYOUT-v3 → Controls / Dark theme). Pure: no DOM, storage passed in. */

export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'sketchbook:theme';

export function parseTheme(value: string | null | undefined): Theme | null {
  return value === 'light' || value === 'dark' ? value : null;
}

/** The stored choice, else the system preference, else light. */
export function initialTheme(stored: string | null | undefined, prefersDark: boolean): Theme {
  return parseTheme(stored) ?? (prefersDark ? 'dark' : 'light');
}

export function readStoredTheme(storage: Pick<Storage, 'getItem'> | null): string | null {
  try {
    return storage?.getItem(THEME_STORAGE_KEY) ?? null;
  } catch {
    return null;
  }
}

export function writeStoredTheme(storage: Pick<Storage, 'setItem'> | null, theme: Theme): void {
  try {
    storage?.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // private mode / blocked storage: the choice just won't persist
  }
}
