import { AnimatePresence, motion } from 'motion/react';
import type { CSSProperties } from 'react';
import { PHONE_FRAME, PHONE_LACE_PAD } from '../../hooks/bookSize';
import { Book } from '../Book/Book';
import { ClosedBook } from '../Cover/ClosedBook';
import { flipTarget } from '../../state/bookMachine';
import { useBook } from '../../state/useBook';
import { viewKind } from '../../state/view';
import { readMs } from '../../styles/tokens';
import styles from './PhoneBook.module.css';

const BASE = import.meta.env.BASE_URL;

/**
 * The phone's book in its lace (layout v3, one page at a time). The book gets the desk's v3 look (blue
 * frame while open, the real cover, the v3 band) scaled to the page: --s here is pageW / 289, so the desk's
 * stage-px numbers fit. The mobile lace sits behind it in both states and both themes; the lace and the
 * book float and tilt together, as on desktop. The dragonfly sits on the lace's top-left corner while the
 * book is open (in after it opens, out first when it closes, like the desk).
 */
export function PhoneBook({ pageW, pageH }: { pageW: number; pageH: number }) {
  const s = pageW / 289;
  const frame = pageW * PHONE_FRAME;
  const pad = (pageW + 2 * frame) * PHONE_LACE_PAD;
  const { state } = useBook();
  const heading = state.flip && state.flip.source !== 'drag' ? flipTarget(state) : state.spread;
  const open =
    viewKind(state.spread, state.openCount) === 'open' && viewKind(heading, state.openCount) === 'open';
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
        <AnimatePresence>
          {open && (
            <motion.img
              key="dragonfly"
              className={styles.dragonfly}
              src={`${BASE}stickers/dragonfly-ornate.webp`}
              alt=""
              aria-hidden
              data-testid="sticker-dragonfly"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: readMs('--panel-ms') / 1000 } }}
              exit={{ opacity: 0, transition: { duration: readMs('--margin-out-ms') / 1000 } }}
            />
          )}
        </AnimatePresence>
      </div>
    </ClosedBook>
  );
}
