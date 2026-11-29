import { useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { images } from '../../content/book';
import { timelineThumb } from '../../content/thumbs';
import { useNavigate } from '../../hooks/useNavigate';
import { flipTarget } from '../../state/bookMachine';
import { useBook } from '../../state/useBook';
import { useOnDesk } from '../Desk/deskContext';
import styles from './Timeline.module.css';

const BASE = import.meta.env.BASE_URL;

/**
 * One thumbnail per spread under the book (PLAN.md 9.6). The current one is raised and outlined; hovering
 * or focusing one shows its title; clicking jumps there. Scrolls sideways when it overflows, keeping the
 * current thumbnail in view. The tip lives outside the scroller so it is never clipped.
 */
export function Timeline() {
  const { book, state, toSpread } = useBook();
  const navigate = useNavigate();
  const reduced = useReducedMotion() ?? false;
  const current = toSpread(flipTarget(state));
  // v3 desk: 46px thumbnails from the -400 images at their own width (LAYOUT-v3 → Thumbnails).
  const desk = useOnDesk();
  const scroller = useRef<HTMLOListElement>(null);
  const [tip, setTip] = useState<{ text: string; x: number } | null>(null);

  useEffect(() => {
    const list = scroller.current;
    const el = list?.querySelector<HTMLElement>(`[data-view="${current}"]`);
    if (!list || !el || typeof list.scrollTo !== 'function') return;
    const left = el.offsetLeft - list.clientWidth / 2 + el.offsetWidth / 2;
    list.scrollTo({ left, behavior: reduced ? 'auto' : 'smooth' });
  }, [current, reduced]);

  const showTip = (el: HTMLElement, text: string | undefined) => {
    const wrap = el.closest<HTMLElement>(`.${styles.timeline}`);
    if (!text || !wrap) return setTip(null);
    const a = el.getBoundingClientRect();
    const w = wrap.getBoundingClientRect();
    setTip({ text, x: a.left - w.left + a.width / 2 });
  };

  return (
    <div className={styles.timeline} data-desk={desk || undefined}>
      {tip && (
        <span className={styles.tip} style={{ left: tip.x }} aria-hidden>
          {tip.text}
        </span>
      )}
      <ol className={styles.strip} ref={scroller} aria-label="Spreads">
        {book.spreads.map((spread, i) => {
          const view = i + 1;
          const thumb = timelineThumb(book, spread);
          const meta = images[thumb.src];
          const name = [`Spread ${view}`, spread.label?.title].filter(Boolean).join(', ');
          return (
            <li key={spread.id}>
              <button
                type="button"
                className={styles.thumb}
                data-view={view}
                data-wide={thumb.wide || undefined}
                aria-label={name}
                aria-current={view === current ? 'page' : undefined}
                style={{ '--thumb-bg': meta?.dominant ?? 'var(--paper)' } as CSSProperties}
                onClick={() => navigate(view)}
                onPointerEnter={(e) => showTip(e.currentTarget, spread.label?.title)}
                onPointerLeave={() => setTip(null)}
                onFocus={(e) => showTip(e.currentTarget, spread.label?.title)}
                onBlur={() => setTip(null)}
              >
                {meta && (
                  <img
                    src={`${BASE}${desk ? (meta.srcset[0]?.src ?? meta.thumb) : meta.thumb}`}
                    // known shape before it loads, so the row never shifts
                    style={desk ? { aspectRatio: `${meta.w} / ${meta.h}` } : undefined}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
