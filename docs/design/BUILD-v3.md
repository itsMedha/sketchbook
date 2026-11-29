# Build brief: layout v3 on the real site (desktop)

For Claude Code. Medha has finalised the design for both the open and the closed book.
**What it should look like:** `public/stickers/LAYOUT-v3.md` (source of truth) and `docs/design/site-v3-final.html` (working reference).
**This file:** how to fit that into the existing code.

## Where things stand
- Phases 0–6 are built (see `PROGRESS.md`). The book, flip, band, margins, write-on, arrows, timeline, toolbar, grid, lightbox and mobile all work.
- The desktop still uses the old navy desk: a top bar with the title + pill, and margins in a 3-column grid.
- v3 replaces the **desktop look** only. Behaviour stays.
- Treat this as a new phase, **"Phase 8: the desk (layout v3)"**. Add it to PLAN.md section 12 and PROGRESS.md. Phase 7 (polish) comes after it.

## How v3 maps onto today's code

| Today | v3 |
|---|---|
| `Stage` 3-column grid, navy `--desk` | A **1440×810 design stage**, scaled to fit. Recommended: a hook computes `s = min(vw/1440, vh/810)`, exposes `--s` and positions everything with `calc(var(--s) * Npx)`. Don't use `transform: scale()` on a wrapper: the drag/flip/band pointer maths would then need un-scaling. |
| `useBookSize` (`VERTICAL_RESERVE` etc.) | On desktop, page size comes from the stage: **page 289 × 438 stage px** (book 599 × 459 incl. the 10.5px blue border). Keep the < 1000px path as is. |
| `TopBar` (title + pill) | **No visible title** (keep the book title as a visually hidden `h1`). The pill moves to the top right (right 197, top 24) as a frosted pill, next to a new **day/night switch** (left 1255, top 24). |
| `LeftMargin` = notes, `RightMargin` = gallery label | **Swapped and restyled.** The left card (`note-card.webp` + SVG text) shows `spread.label`. The right page (`notes-page.svg` + SVG text) shows `spread.notes` with the same icons and write-on. Exact text maths are in LAYOUT-v3. |
| `NoteArrows` | Keep. They now start from the right page and point left onto the book. |
| Intro / outro in the margins | **Closed shows nothing but the book in its lace.** Remove the intro from the desktop. For the outro on the back cover, **ask Medha** before deleting it. |
| `ClosedBook` + `ElasticBand` (navy, 0.78) | Same behaviour. Band `#1f5a52`, at **0.83** of the cover width, 13px wide with 4 faint ribs, wrapping 6px. The cover art is `cover-front`/`cover-back`, filling a **300 × 459** box with no extra blue padding and no book shadow. |
| One lace? (none on the site yet) | Add the **wide lace** (open) and the **tall lace** (closed), crossfading over `--cover-ms` while the cover turns. |
| No stickers on the site yet | Add the **dragonfly** (open only) and the **star** over the left card (open only). |
| No themes yet | Add `html[data-theme]`, the theme backgrounds, the tokens and the switch (LAYOUT-v3 → Controls / Dark theme). |
| Timeline + Toolbar | Same components, restyled as frosted round buttons. The thumbnail row is at top 620, the toolbar at 688. The pill leaves the toolbar row. Closed: ‹ disabled, zoom hidden, no thumbnail raised. |

## Suggested order (stop for review after each step)
1. **Stage + theme:** the scaling stage, theme tokens, backgrounds, the day/night switch (persisted, `prefers-color-scheme`, reduced motion).
2. **Book + lace:** desktop page size from the stage, the wide lace around the open book, the tall lace + plain cover + green band when closed, and the crossfade.
3. **Notes:** the left card (label) and right page (notes) as SVG components with live text, write-on and arrows; the star and dragonfly; fading in after a flip lands and out when closing.
4. **Bar + pill:** frosted controls, the pill in the top right, closed states.
5. **Checks:** compare against `docs/design/v3-{open,closed}-{light,dark}.png` at 1440×810 and 2880×1620 (Playwright screenshots). Also check 1100×760 and 1920×1080. Then axe, reduced motion and keyboard (the band, switch and thumbnails all reachable).

## Must-haves
- SVG text in both notes uses `text-rendering: geometricPrecision` (without it the right page's text drifts off the lines).
- Fonts: make sure `@fontsource/caveat` **600 and 700** and `@fontsource/space-mono` 400 are imported. Wait for `document.fonts.ready` before squeezing text with `textLength`.
- Animate only `transform` and `opacity` (the dragonfly and notes fade; the laces crossfade). Every animation has a reduced-motion fallback.
- Images: `-2000` pages in the open book, `-400` for thumbnails. Everything stays sharp at 2×.
- **Don't touch `content/raw/`.** Medha copies `public/cover/cover-front.png` → `content/raw/cover.png` and `cover-back.png` → `content/raw/back-cover.png`
  herself. If they aren't there yet, tell her rather than working around it.
- Mobile (< 1000px) stays as it is.
- No new dependencies.
- **Commits:** `phase-8: short summary`. **Don't add any `Co-Authored-By`, "Generated with Claude" or similar attribution lines** to commits or PRs
  (Medha's project rule).

## Done when
- Open and closed, light and dark, match the four reference screenshots at 1440×810.
- `npm run typecheck && npm run lint && npm test && npm run e2e` all pass. Existing e2e tests updated where the layout changed on purpose
  (margins swapped, pill moved, no visible title).
- `PROGRESS.md` has the Phase 8 row and decisions-log lines.
- You've given Medha a short summary of what changed and what to look at, plus the one open question: the back-cover outro.
