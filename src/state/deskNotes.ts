/**
 * Layout v3 paper notes (LAYOUT-v3 → Left card text / Right page text). Pure layout maths; units are the
 * notes' own SVG viewBox units.
 */
import type { NoteKey, Spread } from '../content/types';

// ---- left card: spread.label on note-card.webp, viewBox 0 0 460 297 ----

export const CARD_VIEWBOX = { width: 460, height: 297 } as const;
export const CARD_TITLE = { x: 158, y: 76, max: 196 } as const;
export const CARD_ROW = { keyX: 40, valueX: 420, leaderGap: 10, leaderDrop: 6 } as const;

type Label = NonNullable<Spread['label']>;
export type LabelKey = Exclude<keyof Label, 'title'>;
export const LABEL_ORDER: LabelKey[] = ['medium', 'time', 'where', 'soundtrack', 'sip'];

export interface CardRow {
  key: LabelKey;
  value: string;
  /** text baseline */
  y: number;
}

/** Only the fields that exist, in order. Up to 4 rows: from 136 every 35; with 5: from 128 every 30. */
export function cardRows(label: Spread['label']): CardRow[] {
  const present = LABEL_ORDER.flatMap((key) => {
    const value = label?.[key];
    return value ? [{ key, value }] : [];
  });
  const five = present.length > 4;
  const y0 = five ? 128 : 136;
  const step = five ? 30 : 35;
  return present.map((r, i) => ({ ...r, y: y0 + i * step }));
}

/** The dotted leader between a row's label and value: from 10 after the label to 10 before the value. */
export function leader(keyRight: number, valueLeft: number, baseline: number) {
  return {
    x1: keyRight + CARD_ROW.leaderGap,
    x2: valueLeft - CARD_ROW.leaderGap,
    y: baseline - CARD_ROW.leaderDrop,
  };
}

// ---- right page: spread.notes on notes-page.svg, viewBox 0 0 1629 1843 ----

export const PAGE_VIEWBOX = { width: 1629, height: 1843 } as const;
/** Ruled lines. 487 sits under the lily and 1450 / 1591 under the shell, so text uses the six between. */
export const RULED_LINES = [487, 608, 748, 889, 1029, 1169, 1310, 1450, 1591] as const;
const WRITING_LINES = [608, 748, 889, 1029, 1169, 1310] as const;
/** Text sits this far above its ruled line. */
export const BASELINE_LIFT = 24;
export const PAGE_TEXT = { x: 245, labelX: 338, iconLift: 62, iconScale: 3.2, max: 1200 } as const;

const NOTE_ORDER: NoteKey[] = ['drawing', 'learned', 'redo'];
export const NOTE_LABELS: Record<NoteKey, string> = {
  drawing: 'drawing',
  learned: 'learned',
  redo: "i'd redo",
};

export interface PageNote {
  key: NoteKey;
  label: string;
  text: string;
  /** baseline of the heading (icon + label), on lines 608 / 889 / 1169 */
  headingY: number;
  /** baseline of the statement, on lines 748 / 1029 / 1310 */
  textY: number;
}

/** The notes that exist, drawing → learned → i'd redo, filling the ruled lines from the top. */
export function pageNotes(notes: Spread['notes']): PageNote[] {
  return NOTE_ORDER.flatMap((key) => {
    const text = notes?.[key];
    return text ? [{ key, text }] : [];
  }).map(({ key, text }, i) => ({
    key,
    label: NOTE_LABELS[key],
    text,
    headingY: (WRITING_LINES[i * 2] ?? 0) - BASELINE_LIFT,
    textY: (WRITING_LINES[i * 2 + 1] ?? 0) - BASELINE_LIFT,
  }));
}
