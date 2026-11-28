import type { PointerEvent } from 'react';
import type { Side } from '../../hooks/useFlipController';
import styles from './HitZones.module.css';

type Handlers = {
  onPointerDown: (e: PointerEvent<HTMLElement>) => void;
  onPointerMove: (e: PointerEvent<HTMLElement>) => void;
  onPointerUp: (e: PointerEvent<HTMLElement>) => void;
  onPointerCancel: (e: PointerEvent<HTMLElement>) => void;
  onPointerLeave: () => void;
};

interface HitZonesProps {
  zoneHandlers: (side: Side) => Handlers;
  canPrev: boolean;
  canNext: boolean;
  /** single-page mode: each zone is half the page, and a swipe works anywhere on it */
  single?: boolean;
}

/**
 * Invisible layers over each page: click the left page to go back, the right page to go forward,
 * drag from the outer strip to turn by hand, hover the bottom outer corner to peek.
 * Not focusable: the buttons and arrow keys are the accessible way to flip.
 */
export function HitZones({ zoneHandlers, canPrev, canNext, single = false }: HitZonesProps) {
  return (
    <>
      {(['left', 'right'] as const).map((side) => {
        const enabled = side === 'left' ? canPrev : canNext;
        return (
          <div
            key={side}
            className={`${styles.zone} ${styles[side]}`}
            data-single={single || undefined}
            data-testid={`hit-${side}`}
            data-enabled={enabled || undefined}
            {...(enabled ? zoneHandlers(side) : {})}
          >
            <div className={styles.strip} />
          </div>
        );
      })}
    </>
  );
}
