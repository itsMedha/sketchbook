import { AnimatePresence, motion } from 'motion/react';
import { readMs } from '../../styles/tokens';
import { useUi } from '../../ui/uiContext';
import styles from './Toast.module.css';

/** A short message at the bottom of the desk, e.g. "link copied". Announced politely. */
export function Toast() {
  const { toast } = useUi();
  const s = readMs('--panel-ms') / 1000;
  return (
    <div className={styles.region} aria-live="polite" role="status">
      <AnimatePresence>
        {toast && (
          <motion.p
            key={toast.id}
            className={styles.toast}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0, transition: { duration: s } }}
            exit={{ opacity: 0, transition: { duration: s } }}
          >
            {toast.message}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
