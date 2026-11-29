import { motion, useTransform, type MotionValue } from 'motion/react';
import type { Leaf as LeafData } from '../../content/types';
import { liftTilt, liftZ, restAngle, shadeOpacity } from '../../state/flipMath';
import { isTurned, leafZIndex, loadsEagerly, showsImages } from '../../state/view';
import styles from './Leaf.module.css';
import { PageFace } from './PageFace';

interface LeafProps {
  leaf: LeafData;
  view: number;
  leafCount: number;
  paper: string;
  coverAlts: { front: string; back: string };
  pageW: number;
  /** desktop v3: always load the largest image (the -2000 pages) */
  largest?: boolean;
  /** the shared angle of the moving leaf */
  angle: MotionValue<number>;
  /** true when this leaf is the one moving (flip, drag or peek) */
  live: boolean;
}

/** One physical sheet. At rest it lies at 0° (right) or -180° (left); while live it follows `angle`. */
export function Leaf({
  leaf,
  view,
  leafCount,
  paper,
  coverAlts,
  pageW,
  angle,
  live,
  largest = false,
}: LeafProps) {
  const j = leaf.index;
  const turned = isTurned(j, view);
  const showImage = showsImages(j, view);
  const eager = loadsEagerly(j, view);
  // The cover and first open spread are what people see first.
  const highPriority = j <= 1;
  const z = useTransform(angle, liftZ);
  const tilt = useTransform(angle, liftTilt);

  const coverAlt = (face: LeafData['front']) => (face.kind === 'cover' ? coverAlts[face.which] : '');

  const style = live
    ? { rotateY: angle, z, rotateX: tilt, zIndex: leafCount + 10, willChange: 'transform' }
    : { rotateY: restAngle(turned), z: 0, rotateX: 0, zIndex: leafZIndex(j, view, leafCount) };

  return (
    <motion.div
      className={styles.leaf}
      style={style}
      data-leaf={j}
      data-turned={turned}
      data-live={live || undefined}
    >
      <PageFace
        face={leaf.front}
        side="front"
        paper={paper}
        coverAlt={coverAlt(leaf.front)}
        showImage={showImage}
        eager={eager}
        highPriority={highPriority}
        pageW={pageW}
        largest={largest}
        hidden={view !== j}
      >
        {live && <Shade angle={angle} side="front" />}
      </PageFace>
      <PageFace
        face={leaf.back}
        side="back"
        paper={paper}
        coverAlt={coverAlt(leaf.back)}
        showImage={showImage}
        eager={eager}
        highPriority={highPriority}
        pageW={pageW}
        largest={largest}
        hidden={view !== j + 1}
      >
        {live && <Shade angle={angle} side="back" />}
      </PageFace>
    </motion.div>
  );
}

/** Lighting only: a gradient from the spine that darkens as the page stands up. */
function Shade({ angle, side }: { angle: MotionValue<number>; side: 'front' | 'back' }) {
  const opacity = useTransform(angle, shadeOpacity);
  return (
    <motion.div className={`${styles.shade} ${styles[`shade-${side}`]}`} style={{ opacity }} aria-hidden />
  );
}
