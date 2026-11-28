import type { Spread } from '../../content/types';
import styles from './Margins.module.css';

type Label = NonNullable<Spread['label']>;
const ROWS: (keyof Omit<Label, 'title'>)[] = ['medium', 'time', 'where', 'soundtrack', 'sip'];

/** The gallery-style card in the right margin. `compact` shows the title only (full-bleed spreads). */
export function GalleryLabel({ label, compact = false }: { label: Spread['label']; compact?: boolean }) {
  if (!label) return null;
  const rows = compact ? [] : ROWS.filter((key) => label[key]);
  return (
    <div className={styles.label} data-testid="gallery-label">
      <p className={styles.labelTitle}>{label.title}</p>
      {rows.length > 0 && (
        <dl className={styles.labelRows}>
          {rows.map((key) => (
            <div key={key} className={styles.labelRow}>
              <dt>{key}</dt>
              <dd>{label[key]}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
