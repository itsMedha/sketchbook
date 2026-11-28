import { motion } from 'motion/react';
import { Fragment } from 'react';
import styles from './Margins.module.css';

interface WriteOnProps {
  text: string;
  /** ms before the first character appears */
  start: number;
  /** ms between characters; 0 shows the text at once */
  charMs: number;
  /** ms each character takes to fade up */
  fadeMs: number;
}

/**
 * Reveals text one character at a time, like it's being written (PLAN.md 9.4). Characters are grouped
 * per word so lines still only wrap between words. Screen readers get the whole sentence at once.
 */
export function WriteOn({ text, start, charMs, fadeMs }: WriteOnProps) {
  if (charMs <= 0) return <>{text}</>;
  const words = text.split(' ');
  let index = 0;
  return (
    <>
      <span className={styles.srOnly}>{text}</span>
      <span aria-hidden>
        {words.map((word, w) => {
          const chars = [...word].map((ch) => {
            const i = index++;
            return (
              <motion.span
                key={i}
                className={styles.char}
                initial={{ opacity: 0, y: 2 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: (start + i * charMs) / 1000, duration: fadeMs / 1000, ease: 'easeOut' }}
              >
                {ch}
              </motion.span>
            );
          });
          index++; // the space
          return (
            <Fragment key={w}>
              <span className={styles.word}>{chars}</span>
              {w < words.length - 1 ? ' ' : null}
            </Fragment>
          );
        })}
      </span>
    </>
  );
}
