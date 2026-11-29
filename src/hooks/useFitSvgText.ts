import { useLayoutEffect, type DependencyList, type RefObject } from 'react';

/**
 * Squeezes SVG text that is too long: every <text data-max> wider than its data-max (in viewBox units) gets
 * textLength + lengthAdjust. Runs once the web fonts are ready (the widths depend on them), then calls
 * `after` (e.g. to place leader lines from the final text boxes).
 */
export function useFitSvgText(
  ref: RefObject<SVGSVGElement | null>,
  deps: DependencyList,
  after?: (svg: SVGSVGElement) => void,
) {
  useLayoutEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    let cancelled = false;
    const fit = () => {
      if (cancelled) return;
      for (const t of svg.querySelectorAll<SVGTextElement>('text[data-max]')) {
        if (typeof t.getComputedTextLength !== 'function') continue; // jsdom
        t.removeAttribute('textLength');
        t.removeAttribute('lengthAdjust');
        const max = Number(t.dataset.max);
        if (t.getComputedTextLength() > max) {
          t.setAttribute('textLength', String(max));
          t.setAttribute('lengthAdjust', 'spacingAndGlyphs');
        }
      }
      after?.(svg);
    };
    fit();
    void document.fonts?.ready.then(fit);
    return () => {
      cancelled = true;
    };
    // The caller lists what changes the text.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
