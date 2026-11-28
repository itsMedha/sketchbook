import { motion, useTransform, type MotionValue } from 'motion/react';
import { castShadowOpacity, castShadowReach, castShadowSide } from '../../state/flipMath';
import styles from './CastShadow.module.css';

/**
 * The shadow a turning page throws on the page beneath it. It sits on whichever half the page is over,
 * reaching from the spine to just past the page's projected edge. Lighting only.
 */
export function CastShadow({ angle, zIndex }: { angle: MotionValue<number>; zIndex: number }) {
  const rightOpacity = useTransform(angle, (a) => (castShadowSide(a) === 'right' ? castShadowOpacity(a) : 0));
  const leftOpacity = useTransform(angle, (a) => (castShadowSide(a) === 'left' ? castShadowOpacity(a) : 0));
  const scaleX = useTransform(angle, castShadowReach);

  return (
    <>
      <motion.div
        className={`${styles.shadow} ${styles.right}`}
        style={{ opacity: rightOpacity, scaleX, zIndex }}
        aria-hidden
      />
      <motion.div
        className={`${styles.shadow} ${styles.left}`}
        style={{ opacity: leftOpacity, scaleX, zIndex }}
        aria-hidden
      />
    </>
  );
}
