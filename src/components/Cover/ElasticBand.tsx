import { animate, motion, useMotionValue, useReducedMotion, useTransform, type PanInfo } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BAND_PUT_ON,
  BAND_ELASTIC,
  BAND_POSITION,
  BAND_POSITION_V3,
  BAND_V3,
  COVER_V3,
  BAND_SNAP_SPRING,
  BAND_SPRING_BACK,
  bandEndLag,
  bandPath,
  bandStretch,
  flyAway,
  shouldSnap,
} from '../../state/bandMath';
import { useSound } from '../../sound/soundContext';
import { useBook } from '../../state/useBook';
import { readMs } from '../../styles/tokens';
import styles from './ElasticBand.module.css';

/** How far the band wraps past the cover's top and bottom edges (px). */
const WRAP = 6;
/** SVG canvas either side of the band, so the curve has room to bow. */
const SLACK = 80;

/**
 * The elastic band holding the closed book shut (PLAN.md 9.1). Pull it sideways: past 70px it snaps off
 * and the book opens; short of that it springs back. It's also a button, so Enter / Space remove it.
 *
 * Given the desk scale (desktop, layout v3) it takes the v3 look: 13 stage px wide with four faint ribs, at
 * 83% of the 300-wide cover, wrapping 6 stage px past the cover's top and bottom.
 *
 * `enter`: the band was just put back on (BAND_RESTORED). It stretches in from the right and springs into
 * place with the snap sound; with reduced motion it just fades in.
 */
export function ElasticBand({ pageH, scale, enter }: { pageH: number; scale?: number; enter?: boolean }) {
  const v3 = scale !== undefined;
  const { book, dispatch, removeBand } = useBook();
  const reduced = useReducedMotion() ?? false;
  const { play } = useSound();
  const [snapping, setSnapping] = useState(false);
  const dragged = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Put back on: start off to the right and see-through, then spring in (the effect below).
  const x = useMotionValue(enter && !reduced ? BAND_PUT_ON.x * (scale ?? 1) : 0);
  const rotate = useMotionValue(enter && !reduced ? BAND_PUT_ON.rotate : 0);
  const opacity = useMotionValue(enter ? 0 : 1);
  const scaleY = useTransform(x, bandStretch);
  const wrap = v3 ? (COVER_V3.overhangY + BAND_V3.wrap) * scale : WRAP;
  const height = pageH + 2 * wrap;
  const strokeWidth = v3 ? BAND_V3.width * scale : 10;
  // Where the band's centre sits, measured from the cover leaf's left edge (the spine).
  const centre = v3
    ? `${(BAND_POSITION_V3 * COVER_V3.width - COVER_V3.overhangX) * scale}px`
    : `${BAND_POSITION} * var(--page-w)`;
  const cx = SLACK + 5;
  const d = useTransform(x, (v) => bandPath(cx, height, bandEndLag(v)));

  const snap = useCallback(() => {
    if (snapping) return;
    setSnapping(true);
    play('band');
    // Removed from the keyboard? Then focus moves on to the Next button instead of being lost with the band.
    const hadFocus = (document.activeElement as HTMLElement | null)?.dataset.testid === 'elastic-band';
    // The band unmounts as soon as it's removed, so wait out the pause while it's still here (invisible),
    // then remove it and open in one go.
    const done = () => {
      timer.current = setTimeout(() => {
        if (hadFocus) document.querySelector<HTMLElement>('[data-nav="next"]')?.focus();
        dispatch({ type: 'BAND_REMOVED' });
        dispatch({ type: 'OPEN' });
      }, readMs('--band-open-delay-ms'));
    };
    if (reduced) {
      // Reduced motion: the band just fades out.
      void animate(opacity, 0, { duration: readMs('--panel-ms') / 1000 }).then(done);
      return;
    }
    const to = flyAway(x.get());
    void animate(x, to.x, BAND_SNAP_SPRING);
    void animate(rotate, to.rotate, BAND_SNAP_SPRING);
    void animate(opacity, 0, { duration: 0.25 }).then(done);
  }, [snapping, reduced, dispatch, x, rotate, opacity, play]);

  // "Next" and → pull the band off through this.
  useEffect(() => {
    removeBand.current = snap;
    return () => {
      removeBand.current = null;
    };
  }, [removeBand, snap]);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Only on mount: the band appears already put back, so this runs once per return.
  useEffect(() => {
    if (!enter) return;
    play('band');
    if (reduced) {
      void animate(opacity, 1, { duration: readMs('--panel-ms') / 1000 });
      return;
    }
    void animate(x, 0, BAND_SPRING_BACK);
    void animate(rotate, 0, BAND_SPRING_BACK);
    void animate(opacity, 1, { duration: readMs('--panel-ms') / 1000 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (snapping) return;
    if (shouldSnap(x.get()) || shouldSnap(info.offset.x * BAND_ELASTIC)) snap();
    else void animate(x, 0, BAND_SPRING_BACK);
  };

  return (
    <motion.button
      type="button"
      className={v3 ? `${styles.band} ${styles.v3}` : styles.band}
      aria-label="Remove elastic band"
      data-testid="elastic-band"
      data-snapping={snapping || undefined}
      style={{
        x,
        rotate,
        opacity,
        scaleY,
        height,
        top: -wrap,
        left: `calc(var(--leaf-left, 50%) + ${centre} - ${cx}px)`,
        ...(v3
          ? {
              filter: `drop-shadow(${1.6 * scale}px ${1 * scale}px ${1.3 * scale}px rgb(19 33 58 / 0.45))`,
            }
          : {}),
      }}
      drag={snapping ? false : 'x'}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={BAND_ELASTIC}
      dragMomentum={false}
      onDragStart={() => {
        dragged.current = true;
      }}
      onDragEnd={onDragEnd}
      onClick={() => {
        // A click that ends a drag isn't a removal; a plain click, Enter or Space is.
        if (dragged.current) {
          dragged.current = false;
          return;
        }
        snap();
      }}
    >
      <svg width={2 * SLACK + 10} height={height} aria-hidden className={styles.svg}>
        {/* keyboard focus ring: a cream outline around the band */}
        <motion.path
          d={d}
          className={styles.ring}
          strokeWidth={strokeWidth + 6}
          strokeLinecap="round"
          fill="none"
        />
        <motion.path
          d={d}
          className={styles.strip}
          stroke={book.cover.bandColor}
          strokeWidth={strokeWidth}
          strokeLinecap={v3 ? 'butt' : 'round'}
          fill="none"
        />
        {v3 ? (
          // four faint woven ribs along the band
          BAND_V3.ribs.map((dx) => (
            <motion.path
              key={dx}
              d={d}
              stroke={BAND_V3.ribColor}
              strokeOpacity={0.5}
              strokeWidth={0.55 * scale}
              fill="none"
              transform={`translate(${dx * scale} 0)`}
            />
          ))
        ) : (
          // a thin sheen along one edge of the band
          <motion.path
            d={d}
            stroke="rgb(255 255 255 / 0.22)"
            strokeWidth={1.5}
            fill="none"
            transform="translate(-2.5 0)"
          />
        )}
      </svg>
    </motion.button>
  );
}
