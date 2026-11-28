import styles from './SpineShade.module.css';

/** The fixed shading down the gutter of an open spread. A lighting effect only. */
export function SpineShade() {
  return <div className={styles.spine} aria-hidden data-testid="spine-shade" />;
}
