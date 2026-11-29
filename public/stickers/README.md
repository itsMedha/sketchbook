# Scrapbook stickers around the sketchbook

The stickers are arranged per Medha's placement mock and stay in one palette: sage greens, blush pink, ivory, warm gold, with one burgundy accent.

| Sticker | File | Where | Layer |
|---|---|---|---|
| dragonfly (original render, see-through veined wings) | dragonfly.webp | resting on the lace frame's top-left corner | over |
| green orchid (die-cut) | orchid.webp | top-right corner of the left note | over |
| pink lily (die-cut) | lily-pink.webp | bottom-left corner of the left note | over |
| white wired earphones (cut from Medha's own photo) | earphones.webp | buds rest just below the left note; the cables run off the bottom edge of the page; the plug touches the lace's bottom edge | over |
| burgundy lace bow | bow-lace.webp | lace frame's top-right corner | over |
| glitter stars: blush, sage, gold (die-cut) | star-*.webp | top-right of the right label | over |
| water lily with pads | waterlily.webp | tucked under the bottom-left of the right label | under |
| transparent CD | cd-clear.webp (alternatives: cd-rose.webp, cd-sage.webp) | tucked under the bottom-right of the right label | under |
| ammonite shell (die-cut) | ammonite.webp | below the water lily | over |
| deep-pink lily (die-cut) | lily-magenta.webp | lace frame's bottom-right corner | over |

`stickers-layout.json` gives each sticker's exact left / top / width / rotation on the 1440×810 design stage, and whether it sits **under** or **over** the torn notes.

## Prompt for Claude Code
Add the scrapbook stickers from `public/stickers/`, following `public/stickers/README.md`, `stickers-layout.json` and `docs/design/torn-notes-demo.html` (which already places them).
1. Make a `Stickers` layer that reads `stickers-layout.json`. Position each sticker absolutely on the same stage/coordinate system as the lace and notes, so everything scales together.
   - z-order: background → lace → book → stickers marked "under" → torn notes → stickers marked "over" → charm chain.
   - `pointer-events: none`, `alt=""`, `aria-hidden="true"`, `loading="lazy"` (the cover and first spread excepted).
2. Shadows:
   - The die-cut stickers, bow and CD get `filter: drop-shadow(2px 5px 5px rgba(30,15,10,.32))`.
   - `dragonfly` already has its shadow baked in, so give it no filter. The earphones use the normal drop-shadow.
   - Dark mode: the shadow is `rgba(0,0,0,.45)` plus `brightness(.9)`.
3. Life, kept subtle:
   - The dragonfly's wings shimmer: a slow 6s loop of `opacity` .9↔1 plus a ±1.5deg rotate.
   - On page flip, the stickers stay put; only the notes change.
   - Hovering a sticker lifts it 3px with a slightly bigger shadow.
   - Reduced motion: no animation.
4. Let the stage clip overflow (`overflow: hidden`), so the earphone cables disappear off the bottom edge.
5. Mobile (< 1000px): hide the earphones, CD, ammonite and the deep-pink lily. Keep the orchid on the notes card, the stars on the label card and the bow, each scaled to 70%.
6. Never cover the drawing on the book's pages.
