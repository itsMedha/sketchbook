import { AnimatePresence, animate, motion, useReducedMotion } from 'motion/react';
import { useLayoutEffect, useRef } from 'react';
import { images } from '../../content/book';
import { spreadThumb } from '../../content/thumbs';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useNavigate } from '../../hooks/useNavigate';
import { flipTarget } from '../../state/bookMachine';
import { useBook } from '../../state/useBook';
import { readEase, readMs } from '../../styles/tokens';
import { useUi } from '../../ui/uiContext';
import { ToolIcon } from '../Toolbar/ToolIcon';
import styles from './GridView.module.css';

const BASE = import.meta.env.BASE_URL;

/** All spreads at a glance (PLAN.md 9.8). */
export function GridView() {
  const { overlay } = useUi();
  return <AnimatePresence>{overlay === 'grid' && <GridPanel key="grid" />}</AnimatePresence>;
}

function Thumb({ name, alt = '' }: { name: string; alt?: string }) {
  const meta = images[name];
  if (!meta) return <span className={styles.paper} />;
  return (
    <img
      src={`${BASE}${meta.thumb}`}
      alt={alt}
      loading="lazy"
      decoding="async"
      draggable={false}
      style={{ backgroundColor: meta.dominant }}
    />
  );
}

function GridPanel() {
  const { book, state, toSpread } = useBook();
  const { closeOverlay } = useUi();
  const navigate = useNavigate();
  const reduced = useReducedMotion() ?? false;
  const panel = useRef<HTMLDivElement>(null);
  const current = toSpread(flipTarget(state));
  const fadeS = readMs('--panel-ms') / 1000;

  useFocusTrap(panel, {
    initial: `[data-view="${current}"]`,
    returnTo: () => document.querySelector<HTMLElement>('[data-toolbar="grid"]'),
    onEscape: closeOverlay,
  });

  // Opening: the current spread's tile grows out of the book's place on the desk, then settles into the
  // grid (a measured shared-layout move: the book itself stays put underneath).
  useLayoutEffect(() => {
    if (reduced) return;
    const tile = panel.current?.querySelector<HTMLElement>(`[data-view="${current}"]`);
    const bookEl = document.querySelector('section[aria-roledescription="book"]');
    if (!tile || !bookEl) return;
    const from = bookEl.getBoundingClientRect();
    const to = tile.getBoundingClientRect();
    if (!to.width || !to.height) return;
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    void animate(
      tile,
      { x: [dx, 0], y: [dy, 0], scaleX: [from.width / to.width, 1], scaleY: [from.height / to.height, 1] },
      { duration: readMs('--flip-ms') / 1000, ease: readEase('--ease-page') },
    );
    // Measure once, as the panel opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const choose = (view: number) => {
    navigate(view, { instant: true });
    closeOverlay();
  };

  return (
    <motion.div
      ref={panel}
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="All spreads"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: fadeS } }}
      exit={{ opacity: 0, transition: { duration: fadeS } }}
    >
      <header className={styles.header}>
        <h2 className={styles.title}>
          {book.title} · {book.volume}
        </h2>
        <button type="button" className={styles.close} aria-label="Close all spreads" onClick={closeOverlay}>
          <ToolIcon name="close" />
        </button>
      </header>
      <ol className={styles.grid}>
        {book.spreads.map((spread, i) => {
          const view = i + 1;
          const thumb = spreadThumb(book, spread);
          const name = [`Spread ${view}`, spread.date, spread.label?.title].filter(Boolean).join(', ');
          return (
            <li key={spread.id} className={styles.item}>
              <button
                type="button"
                className={styles.tile}
                data-view={view}
                aria-label={name}
                aria-current={view === current ? 'page' : undefined}
                onClick={() => choose(view)}
              >
                <span className={styles.spread} data-kind={thumb.kind}>
                  {thumb.kind === 'wide' ? (
                    <Thumb name={thumb.src} />
                  ) : (
                    <>
                      <Thumb name={thumb.left} />
                      <Thumb name={thumb.right} />
                    </>
                  )}
                </span>
              </button>
              <span className={styles.date} aria-hidden>
                {spread.date ?? ' '}
              </span>
            </li>
          );
        })}
      </ol>
    </motion.div>
  );
}
