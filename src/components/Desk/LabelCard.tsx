import { useRef } from 'react';
import type { Spread } from '../../content/types';
import { useFitSvgText } from '../../hooks/useFitSvgText';
import { CARD_ROW, CARD_TITLE, CARD_VIEWBOX, cardRows, leader } from '../../state/deskNotes';
import styles from './DeskNotes.module.css';

const BASE = import.meta.env.BASE_URL;

/** Place each row's dotted leader between its label and value, once the fonts have set their widths. */
function placeLeaders(svg: SVGSVGElement) {
  for (const row of svg.querySelectorAll<SVGGElement>('[data-row]')) {
    const k = row.querySelector<SVGTextElement>('[data-key]');
    const v = row.querySelector<SVGTextElement>('[data-value]');
    const line = row.querySelector<SVGLineElement>('line');
    if (!k || !v || !line || typeof k.getBBox !== 'function') continue;
    const kb = k.getBBox();
    const vb = v.getBBox();
    const l = leader(kb.x + kb.width, vb.x, Number(k.getAttribute('y')));
    line.setAttribute('x1', String(l.x1));
    line.setAttribute('x2', String(Math.max(l.x1, l.x2)));
    line.setAttribute('y1', String(l.y));
    line.setAttribute('y2', String(l.y));
  }
}

/**
 * The left card (LAYOUT-v3 → Left card text): `spread.label` written on note-card.webp. Live SVG text;
 * a visually hidden copy carries it for screen readers.
 */
export function LabelCard({ label }: { label: NonNullable<Spread['label']> }) {
  const svg = useRef<SVGSVGElement>(null);
  const rows = cardRows(label);
  useFitSvgText(svg, [label], placeLeaders);

  return (
    <>
      <svg
        ref={svg}
        className={styles.svg}
        viewBox={`0 0 ${CARD_VIEWBOX.width} ${CARD_VIEWBOX.height}`}
        aria-hidden
      >
        <image
          href={`${BASE}stickers/note-card.webp`}
          width={CARD_VIEWBOX.width}
          height={CARD_VIEWBOX.height}
          preserveAspectRatio="none"
        />
        <text className={styles.cardTitle} x={CARD_TITLE.x} y={CARD_TITLE.y} data-max={CARD_TITLE.max}>
          {label.title}
        </text>
        {rows.map((r) => (
          <g key={r.key} data-row={r.key}>
            <line className={styles.leader} x1={CARD_ROW.keyX} x2={CARD_ROW.keyX} y1={r.y} y2={r.y} />
            <text className={styles.cardKey} x={CARD_ROW.keyX} y={r.y} data-key>
              {r.key}
            </text>
            <text className={styles.cardValue} x={CARD_ROW.valueX} y={r.y} textAnchor="end" data-value>
              {r.value}
            </text>
          </g>
        ))}
      </svg>
      <div className={styles.srOnly}>
        <p>{label.title}</p>
        {rows.length > 0 && (
          <dl>
            {rows.map((r) => (
              <div key={r.key}>
                <dt>{r.key}</dt>
                <dd>{r.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </>
  );
}
