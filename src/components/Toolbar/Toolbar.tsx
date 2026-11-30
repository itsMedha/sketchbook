import { useShare } from '../../hooks/useShare';
import { useSound } from '../../sound/soundContext';
import { useBook } from '../../state/useBook';
import { viewKind } from '../../state/view';
import { useUi } from '../../ui/uiContext';
import { PrevNext } from '../Book/PrevNext';
import { useOnDesk } from '../Desk/deskContext';
import { ToolIcon } from './ToolIcon';
import styles from './Toolbar.module.css';

/**
 * The control row under the book (PLAN.md 9.7): back, grid, share, zoom, sound, forward.
 * Round 40px icon buttons with labels and tooltips. On the v3 desk: 44px frosted buttons, and while the
 * book is closed the zoom button is hidden (LAYOUT-v3 → Toolbar).
 *
 * Back on the front cover with the band off, a band button puts it back on; focus moves to the band, so
 * Enter takes it straight off again.
 */
export function Toolbar() {
  const { book, state, dispatch } = useBook();
  const { overlay, openOverlay, closeOverlay } = useUi();
  const sound = useSound();
  const share = useShare(`${book.title} · ${book.volume}`);
  const open = viewKind(state.spread, state.openCount) === 'open';
  const desk = useOnDesk();
  const bandBack = state.spread === 0 && state.bandOff && !state.flip;
  const restoreBand = () => {
    dispatch({ type: 'BAND_RESTORED' });
    // the button goes away with the band back on: hand focus to the band (after it mounts)
    requestAnimationFrame(() => document.querySelector<HTMLElement>('[data-testid="elastic-band"]')?.focus());
  };

  return (
    <nav className={styles.toolbar} aria-label="Book controls" data-desk={desk || undefined}>
      <PrevNext position="prev" />
      <span className={styles.divider} aria-hidden />
      <button
        type="button"
        className={styles.button}
        data-toolbar="grid"
        data-tip="all spreads (G)"
        aria-label="Show all spreads"
        aria-pressed={overlay === 'grid'}
        onClick={() => (overlay === 'grid' ? closeOverlay() : openOverlay('grid'))}
      >
        <ToolIcon name="grid" />
      </button>
      <button
        type="button"
        className={styles.button}
        data-toolbar="share"
        data-tip="share this page"
        aria-label="Share this page"
        onClick={() => void share()}
      >
        <ToolIcon name="share" />
      </button>
      {bandBack && (
        <button
          type="button"
          className={styles.button}
          data-toolbar="band"
          data-tip="put the band back on"
          aria-label="Put the band back on"
          onClick={restoreBand}
        >
          <ToolIcon name="band" />
        </button>
      )}
      {(open || !desk) && (
        <button
          type="button"
          className={styles.button}
          data-toolbar="zoom"
          data-tip="zoom in (Z)"
          aria-label="Zoom into the drawing"
          disabled={!open}
          onClick={() => openOverlay('lightbox')}
        >
          <ToolIcon name="zoom" />
        </button>
      )}
      <button
        type="button"
        className={styles.button}
        data-toolbar="sound"
        data-tip={sound.enabled ? 'sound on (M)' : 'sound off (M)'}
        aria-label="Paper sounds"
        aria-pressed={sound.enabled}
        onClick={sound.toggle}
      >
        <ToolIcon name={sound.enabled ? 'sound-on' : 'sound-off'} />
      </button>
      <span className={styles.divider} aria-hidden />
      <PrevNext position="next" />
    </nav>
  );
}
