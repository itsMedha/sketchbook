# Layout v3 (desktop ≥ 1000px): FINAL

Approved by Medha on 30 Nov 2026. **This file is the single source of truth.** It replaces `LAYOUT-v2.md` and every earlier draft
of this file. Anything not listed here (linen, title strip, cloud lamp, charm chain, pillow tag, date, earphones, CD,
stickers on the cover, a hint while closed) was tried and **rejected**: don't build it.

| Reference | What |
|---|---|
| `docs/design/site-v3-final.html` | Working page with both states, wired to the real files in `public/`. Serve the repo root (`npx serve .`) and open `/docs/design/site-v3-final.html`. Hash `#open`, `#dark`, `#open-dark`. Click the band to open, ‹ to close. |
| `docs/design/v3-open-{light,dark}.png` | Open book, 2880×1620 (2× the stage) |
| `docs/design/v3-closed-{light,dark}.png` | Closed book, 2880×1620 |
| `docs/design/layout-v3.json` | The same numbers, machine-readable |
| `public/notes/final/left-card-open.*`, `right-page-open.*` | The locked look of the two paper notes (page 8). Match them; only the words change per page. |

## The stage

Everything is laid out on a **1440×810 design stage**, scaled to fit the viewport (`s = min(vw/1440, vh/810)`), centred.
All numbers below are stage px. Two states: **open** (a spread is showing) and **closed** (front or back cover).

## Both states

| Element | Position (stage px) | Notes |
|---|---|---|
| Background | full bleed, `cover` | `backgrounds/bg-{light,dark}-desktop.webp`. Theme change crossfades 600ms. |
| Page pill | top 24, right edge at 197 from the stage's right, h 36 | Frosted pill (see Controls). Text: `page 8 of 16`, with the numbers in `--num`. Closed: `cover` / `back cover`. |
| Day/night switch | left 1255, top 24, 88×36 | See Controls. |
| Thumbnails | top 620, centred | 46px tall, gap 6, 2px white ring. Current page raised 6px with a 2.5px `--ink` ring. Closed: none raised. |
| Toolbar | top 688, centred, gap 12 | `‹ │ grid share zoom sound │ ›`: 44px round frosted buttons, separators 1.5×24. Closed: ‹ disabled (45% opacity), zoom hidden. |

## Open state

| Element | Position | Notes |
|---|---|---|
| Lace (wide) | left 380, top 60, w 680 | `lace/lace-frame-desktop-light.webp` in **both** themes. `drop-shadow(6px 12px 10px rgba(25,12,20,.35))`. |
| Book | left 421, top 101, 599×459 | `padding 10.5px; background #96b8de; border-radius 14px; box-shadow 0 16px 26px rgba(30,15,10,.35)`. Two pages + spine shade, as the site has now. |
| Dragonfly | left 338, top 70, w 136, rotate 20° | `stickers/dragonfly-ornate.webp`, on the lace's top-left corner, above the book. |
| Left card (`spread.label`) | left 86, top 312, w 229 | `stickers/note-card.webp` with live SVG text. `drop-shadow(2px 7px 7px rgba(27,18,16,.38))`. |
| Star | left 78, top 282, w 84 | `stickers/star-combined.svg`, over the card's corner. |
| Right page (`spread.notes`) | left 1108.2, top 247.6, w 247.5 | `notes/notes-page.svg` (lined page + lily + shell in one file) with live SVG text over it. |

### Left card text (SVG over the card, viewBox `0 0 460 297`)
- **Title:** `label.title`, Caveat 700 46u, x 158, baseline 76. Max width 196u; squeeze with `textLength` past that.
- **Rows:** only the fields that exist, in the order `medium, time, where, soundtrack, sip`.
  - Label: Space Mono 19u, letter-spacing .6, `--pen-soft`, x 40.
  - Value: Caveat 600 34u, `--pen`, right-aligned at x 420.
  - Dotted leader from 10u after the label to 10u before the value, at baseline − 6: stroke `--pen-soft` at 45%, width 1.6, dash `1.5 5`, round caps.
  - Up to 4 rows: first baseline 136, step 35. With 5 rows: first baseline 128, step 30.

### Right page text (SVG over `notes-page.svg`, same viewBox `0 0 1629 1843`)
- Ruled lines at y 487, 608, 748, 889, 1029, 1169, 1310, 1450, 1591. Text baseline = line − 24.
- Headings sit on lines 608 / 889 / 1169. Statements sit on 748 / 1029 / 1310.
  Line 487 is under the lily and 1450 / 1591 are under the shell, so they stay empty.
- **Heading:** the existing note icon (`Margins/icons.tsx`) at `translate(245, baseline − 62) scale(3.2)`, stroke `--pen-soft` 1.7,
  then the label (`drawing` / `learned` / `i'd redo`) at x 338, Space Mono 59u, letter-spacing 2, `--pen-soft`.
- **Statement:** x 245, Caveat 600 112u, `--pen`. Max width 1200u; squeeze with `textLength` after `document.fonts.ready`.
- Order: drawing → learned → i'd redo. Left-aligned. The write-on animation and the note arrows keep working;
  arrows now start at the right page and run left onto the book.
- **Must:** `text-rendering: geometricPrecision` on this SVG's text (and on the card's). The SVG is drawn at about 0.15×, and without it
  Chrome sometimes rounds the font size so the text lands off the ruled lines.

Ink in both themes: `--pen #23315e`, `--pen-soft #5d6684` (the papers stay light).
**Full-bleed spreads:** keep today's behaviour (both notes dim to 35% until hovered).

## Closed state (front or back cover)

**Only the book in its lace.** No dragonfly, no cards, no star, no hint, nothing on the cover.

| Element | Position | Notes |
|---|---|---|
| Lace (tall) | left 529.3, top 60.3, w 381.3 | `lace/lace-frame-closed.webp`: the same lace, thickness and corner radius as the wide frame, built around the closed book. Same drop shadow. |
| Closed book | left 570, top 101, 300×459 | The cover art fills the box. No shadow on the book. |
| Elastic | over the cover at 83% of its width | The existing `ElasticBand` (see below). |

- **Cover art:** `cover/cover-front.svg` / `cover/cover-back.svg` (PNGs 1188×1818 next to them).
  - Plain, in the open book's blue `#96b8de`, with a fine cloth weave, a hinge groove by the spine and soft light from the top-left.
  - Rounded corners (r 14) on the fore-edge only.
  - The back is mirrored.
  - **Medha** copies `public/cover/cover-front.png` → `content/raw/cover.png` and `cover-back.png` → `content/raw/back-cover.png`
    (Claude Code never writes to `content/raw/`).
- **Elastic band:** keep `ElasticBand` and its behaviour, with these changes:
  - colour **`#1f5a52`** (`cover.bandColor` in `content/vol-01.ts`)
  - position **83%** of the cover width (the `0.78` in `ElasticBand.tsx`)
  - **13px** wide with four faint vertical ribs (`#0b2a26` at 50%, 0.55 wide)
  - wraps 6px past the top and bottom
  - shadow `drop-shadow(1.6px 1px 1.3px rgba(19,33,58,.45))`

  The look is in `cover/sketchbook-front.svg`.
- **Back cover:** the same closed layout with `cover-back` in the tall lace. The current outro (thanks message + portfolio link) has no place
  in this design. **Ask Medha** where (or whether) she wants it before removing it.

## Opening and closing
- Keep today's sequence: pull the band → the cover turns (`--cover-ms` 1100ms) → the book re-centres → the spread lands.
- Over the same 1100ms the **tall lace crossfades to the wide lace** (opacity only); reverse on close.
- The dragonfly, card, star and right page **fade in after** the spread lands (`--panel-ms`) and fade out first when closing.
  The notes' write-on still runs after they appear.
- Reduced motion: no turn and no crossfade timing; states swap instantly (or with the existing 200ms crossfade).

## Controls
- **Frosted surfaces** (pill, switch, toolbar buttons): `background var(--btn); border 1.5px solid var(--btn-line); backdrop-filter blur(12px)`.
  - Light theme: `--btn rgba(246,236,222,.66)`, `--btn-line rgba(58,48,44,.35)`, `--ink #3a302c`, `--num #1d2a55`.
  - Dark theme: `--btn rgba(16,20,40,.5)`, `--btn-line rgba(239,233,220,.45)`, `--ink #efe9dc`, `--num #fff6df`.
- **Day/night switch:** `<button role="switch" aria-checked={dark} aria-label="Night mode">`.
  - A faint sun icon (left) and moon icon (right) on the track, at 55% opacity, 16px.
  - A 28px cream knob (`--knob #fbf4e6` light / `#f3ead6` dark) slides `translateX(51px)` over 350ms with a slight overshoot and shows a 17px sun or moon
    (`--glyph #9a7430` light / `#3d4f86` dark).
  - Initial theme: the stored choice (`localStorage` key `sketchbook:theme`, wrapped in try/catch), else `prefers-color-scheme`, else light.
  - Sets `html[data-theme]`. Reduced motion: no slide.
- **Page pill:** Space Mono 12.5px, padding 0 18px, `aria-live="polite"`.

## Dark theme
- Stickers (dragonfly, star): `drop-shadow(2px 5px 6px rgba(0,0,0,.45)) brightness(.9)`.
- Card and right page: `drop-shadow(2px 7px 8px rgba(0,0,0,.45)) brightness(.93)`.
- Closed cover: `brightness(.92)`.
- The lace uses the same light file in both themes. No lamp glow.

## Sharpness
Every raster is at least 3× its display size, and the notes, star and covers are SVG, so the stage can scale up on large or high-DPI screens.
Use the `-2000` page images for the open book and the `-400` ones for thumbnails.

## Out of scope
- Mobile (< 1000px): keep `MobileCard` and the current phone layout for now.
- Unused files that can stay in the repo but must not be used: `notes/linen.svg`, `notes/title-strip.svg`, `notes/torn-*`,
  `notes/final/left-card-closed.*` and `right-page-closed.*` (closed shows no notes), `charm-chain/*`,
  `stickers/{pillow,cloud-*,cd-*,earphones,bow-lace,orchid,waterlily,lily-magenta,star-gold,star-sage,star-blush,dragonfly,lily-pink,ammonite}`
  (the lily and shell are already inside `notes-page.svg`; the star is `star-combined.svg`).
