import type { CSSProperties } from 'react';
import { PHONE_FRAME, PHONE_LACE_PAD } from '../../hooks/bookSize';
import { Book } from '../Book/Book';
import { ClosedBook } from '../Cover/ClosedBook';
import styles from './PhoneBook.module.css';

const BASE = import.meta.env.BASE_URL;

/**
 * The phone's book in its lace (layout v3, one page at a time). The book gets the desk's v3 look (blue
 * frame while open, the real cover, the v3 band) scaled to the page: --s here is pageW / 289, so the desk's
 * stage-px numbers fit. The mobile lace sits behind it in both states and both themes; the lace and the
 * book float and tilt together, as on desktop.
 */
export function PhoneBook({ pageW, pageH }: { pageW: number; pageH: number }) {
  const s = pageW / 289;
  const frame = pageW * PHONE_FRAME;
  const pad = (pageW + 2 * frame) * PHONE_LACE_PAD;
  const style = { '--s': s, padding: frame + pad } as CSSProperties;
  return (
    <ClosedBook className={styles.phoneBook}>
      <div className={styles.inner} style={style} data-testid="phone-book">
        <img
          className={styles.lace}
          src={`${BASE}lace/lace-frame-mobile-light.webp`}
          alt=""
          aria-hidden
          decoding="async"
          data-testid="lace"
        />
        <Book pageW={pageW} pageH={pageH} deskScale={s} />
      </div>
    </ClosedBook>
  );
}
