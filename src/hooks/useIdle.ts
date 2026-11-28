import { useEffect, useState } from 'react';

const ACTIVITY = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'] as const;

/**
 * True once there has been no pointer or keyboard activity for `ms`. With `latch`, it stays true after
 * that (used for hints that shouldn't flicker away as soon as the visitor moves).
 */
export function useIdle(ms: number, { enabled = true, latch = false } = {}): boolean {
  const [idle, setIdle] = useState(false);

  useEffect(() => {
    if (!enabled) {
      setIdle(false);
      return;
    }
    let timer = setTimeout(() => setIdle(true), ms);
    let latched = false;
    const onActivity = () => {
      if (latched) return;
      clearTimeout(timer);
      setIdle(false);
      timer = setTimeout(() => {
        setIdle(true);
        if (latch) latched = true;
      }, ms);
    };
    for (const type of ACTIVITY) window.addEventListener(type, onActivity, { passive: true });
    return () => {
      clearTimeout(timer);
      for (const type of ACTIVITY) window.removeEventListener(type, onActivity);
    };
  }, [ms, enabled, latch]);

  return idle;
}
