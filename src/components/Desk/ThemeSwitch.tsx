import { useTheme } from '../../hooks/useTheme';
import styles from './ThemeSwitch.module.css';

function Sun({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden>
      <circle cx="12" cy="12" r="3.6" />
      <path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6L18 18M6 18l1.4-1.4M16.6 7.4L18 6" />
    </svg>
  );
}

function Moon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden>
      <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z" />
    </svg>
  );
}

/**
 * Day / night (LAYOUT-v3 → Controls): a frosted track with a faint sun and moon, and a cream knob that
 * slides across showing the current one. A real switch: Space / Enter toggle it, screen readers hear its
 * state. Reduced motion: the knob jumps instead of sliding (global.css).
 */
export function ThemeSwitch({ className }: { className?: string | undefined }) {
  const { theme, toggle } = useTheme();
  const dark = theme === 'dark';
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Night mode"
      className={[styles.switch, className].filter(Boolean).join(' ')}
      data-testid="theme-switch"
      onClick={toggle}
    >
      <Sun className={`${styles.hint} ${styles.hintSun}`} />
      <Moon className={`${styles.hint} ${styles.hintMoon}`} />
      <span className={styles.knob} data-dark={dark || undefined} aria-hidden>
        <Sun className={`${styles.glyph} ${styles.glyphSun}`} />
        <Moon className={`${styles.glyph} ${styles.glyphMoon}`} />
      </span>
    </button>
  );
}
