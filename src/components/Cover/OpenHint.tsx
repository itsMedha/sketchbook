import { useIdle } from '../../hooks/useIdle';
import { useBook } from '../../state/useBook';
import { readMs } from '../../styles/tokens';
import styles from './OpenHint.module.css';

/**
 * "pull the band to open", under the closed book. Appears after 2s idle, then stays (and pulses) until the
 * band is off. Its row always keeps its height so nothing below it moves.
 */
export function OpenHint() {
  const { state } = useBook();
  const waiting = state.spread === 0 && !state.bandOff;
  const idle = useIdle(readMs('--hint-delay-ms'), { enabled: waiting, latch: true });
  const shown = waiting && idle;
  return (
    <p className={styles.hint} data-shown={shown || undefined} data-testid="open-hint" aria-hidden={!shown}>
      pull the band to open
    </p>
  );
}
