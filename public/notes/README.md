# Torn notebook notes (left notes, right label)

Each card is a scrap torn out of a spiral notebook: a torn edge with half-holes, ruled blue lines, paper grain, soft aged edges and a strip of washi tape (sage on the notes, dusty rose on the label). The SVGs are only the paper, with no text, so the words stay live, selectable and accessible.

| File | Use |
|---|---|
| torn-notes-light.svg / torn-notes-dark.svg | left card: drawing / learned / i'd redo |
| torn-label-light.svg / torn-label-dark.svg | right card: title + medium / time / where / sip |
| torn-notes-spec.json | viewBox, paper box, text left/right limits and the y of every ruled line |
| torn-notes-demo.html (in `docs/design/`) | the working reference: open it in the dev server and copy its structure |
| torn-notes-mock.jpg (in `docs/design/`) | screenshot of light and dark |

## How the text sits on the lines
Build each card as one inline `<svg>` with the paper's viewBox. Inside it, put `<image href="torn-…svg">` covering the viewBox, then `<text>` elements. A text's `y` is its baseline, so set `y = lineY - 5`. Text then always lands on a ruled line, whatever the font.

- **notes** (viewBox `-24 -24 348 340`, lines at 66 96 126 156 186 216 246 276)
  - Labels "drawing" / "learned" / "i'd redo": Space Mono 11px at y 62 / 122 / 182.
  - Handwritten notes: Caveat 600, 25px at y 91 / 151 / 211.
  - x = 30.
- **label** (viewBox `-24 -24 348 284`, lines at 72 102 132 162 192)
  - Title: Caveat 700, 33px at y 66.
  - Rows at y 97 / 127 / 157 / 187: key in Space Mono 11px at x 30; value in Caveat 600, 23px, right-aligned (`text-anchor="end"`) at x 282.
- Show only the rows a spread has. If there are no notes, hide the left card.
- **Long lines:** after `document.fonts.ready`, if `getComputedTextLength()` is greater than `282 - x`, set `textLength` and `lengthAdjust="spacingAndGlyphs"`. Notes are kept to 8 words or fewer, so this rarely triggers.
- **Ink colours:** `#23315e`, with `#5d6684` for the small labels. Use the same in both themes, because the paper stays light.

## Prompt for Claude Code
Replace the frosted margin cards with the torn-note cards from `public/notes/`. Read `public/notes/README.md` and copy the structure of `docs/design/torn-notes-demo.html`.
1. Make one `TornNote` component (`kind: 'notes' | 'label'`) that renders the inline SVG with the paper `<image>` and `<text>` lines exactly as specced. It's fed from each spread's `notes` and `label` in `content/vol-01.ts`.
2. Placement: the left card sits just left of the lace frame (gap 14px), rotated -2.2deg. The right card sits just right of it, rotated +2deg. Both are vertically centred on the book (the right one 60px lower, as in the mock). Width is about 290px on desktop.
3. Swap the paper `href` with the theme (`-light` ↔ `-dark`).
4. Motion: when a spread changes, the cards slip out (y +8px, fade) and the new ones settle in, with a tiny rotate wobble of ±1deg, after the page flip finishes. Keep the write-on effect for the handwritten lines if it's already built.
5. Mobile (< 1000px): stack both cards under the book, full width up to 360px, with no rotation.
6. Accessibility: each `<svg>` has `role="group"` and an `aria-label` ("Notes about this drawing" / "About this drawing"). The text stays real `<text>`, so screen readers read it.
