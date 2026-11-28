import type { ReactNode } from 'react';
import { images } from '../../content/book';
import type { LeafFace } from '../../content/types';
import styles from './PageFace.module.css';

interface PageFaceProps {
  face: LeafFace;
  /** which face of the leaf this is: front shows on the right, back on the left */
  side: 'front' | 'back';
  /** the paper image used for blank sides */
  paper: string;
  /** alt text for cover faces */
  coverAlt: string;
  /** false → render only paper colour (far away from the current view) */
  showImage: boolean;
  eager: boolean;
  highPriority: boolean;
  /** rendered page width in px, used for `sizes` */
  pageW: number;
  /** hidden from assistive tech when this face isn't on top */
  hidden: boolean;
  /** lighting overlays (shade) drawn above the image */
  children?: ReactNode;
}

const BASE = import.meta.env.BASE_URL;

export function PageFace({
  face,
  side,
  paper,
  coverAlt,
  showImage,
  eager,
  highPriority,
  pageW,
  hidden,
  children,
}: PageFaceProps) {
  const src = face.kind === 'blank' ? paper : face.src;
  const alt = face.kind === 'art' ? face.alt : face.kind === 'cover' ? coverAlt : '';
  const half = face.kind === 'art' ? face.half : undefined;
  const meta = images[src];

  const className = [styles.face, styles[side], face.kind === 'cover' && styles.cover]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={className}
      style={meta ? { backgroundColor: meta.dominant } : undefined}
      aria-hidden={hidden || undefined}
      data-face={face.kind}
    >
      {showImage && meta && (
        <img
          className={half ? `${styles.img} ${styles[`half-${half}`]}` : styles.img}
          src={`${BASE}${meta.srcset.at(-1)?.src ?? ''}`}
          srcSet={meta.srcset.map((s) => `${BASE}${s.src} ${s.width}w`).join(', ')}
          sizes={`${half ? pageW * 2 : pageW}px`}
          alt={alt}
          decoding="async"
          loading={eager ? 'eager' : 'lazy'}
          // React 18 only passes the lowercase attribute through.
          {...{ fetchpriority: highPriority ? 'high' : 'auto' }}
          draggable={false}
        />
      )}
      {children}
    </div>
  );
}
