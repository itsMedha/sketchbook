# Progress

| Phase | Status | Notes |
|---|---|---|
| 0: Scaffold and pipeline | ✅ done | 44 unit tests + e2e green. Live at https://itsmedha.github.io/sketchbook/ (Pages source: GitHub Actions) |
| 1: Static book and layout | ✅ done | 69 unit + 10 e2e (desktop + mobile) green. CLS < 0.02 with images slowed down. JS 52 KB gzipped |
| 2: The flip | ✅ done | 100 unit + 19 e2e green (no wrong page on any frame while hammering flips). 60fps and feel checked by hand |
| 3: Cover, band, open/close | ✅ done | 110 unit + 30 e2e green, incl. the full journey band → open → back cover → front cover, keyboard band removal and reduced motion |
| 4: Living margins | ✅ done | 129 unit + 39 e2e green. Margins clear as a flip starts and fill in only once it lands; arrow tips land within 2px of the target at 1100, 1440 and 1920 wide, and after a resize |
| 5: Navigation and extras | ✅ done | 168 unit + 58 e2e green. `#/p/5` opens on spread 5; Back/Forward tested; grid and lightbox fully keyboard-usable (focus trap, Esc, focus returns to the toolbar). Sound is wired but silent until the files arrive (Phase 7) |
| 6: Mobile, a11y, reduced motion | 🟡 built, needs a real-phone check | 182 unit + 82 e2e green (desktop + Pixel 7 emulation). axe: no serious issues on cover, open spread, back cover, grid, lightbox, phone, reduced motion. Try it on a real iPhone (Safari) and Android (Chrome), then mark ✅ |
| 8: The desk (layout v3) | 🟡 in progress | Built before Phase 7, on branch `phase-8-desk`. Steps 1 (stage + theme) and 2 (book + lace) done. Step 3 (notes) built, waiting for review |
| 7: Polish and launch | ⬜ not started | Comes after Phase 8 |

Status key: ⬜ not started · 🟡 in progress · ✅ done

## Decisions log
<!-- One line per decision that changes PLAN.md, newest first. e.g. "2026-12-02: band threshold 70px → 55px, felt too stiff on trackpad" -->
- 2026-11-30: Phase 8 step 3. Desktop margins are gone: the left card (`LabelCard`, note-card.webp + SVG) shows `spread.label`, the right page (`NotesPage`, notes-page.svg + SVG) shows `spread.notes` on the ruled lines with the letter-by-letter write-on, exactly per LAYOUT-v3 (`state/deskNotes.ts`, unit-tested). Text is squeezed with textLength after `document.fonts.ready` and uses geometricPrecision; screen readers get a hidden HTML copy (the SVG is aria-hidden). Card and page swap per spread like the old margins; the star and dragonfly stay while open and leave first when closing. Full-bleed spreads dim both notes to 35% (rows stay). Arrows start left of a note on the right page and run left onto the book, bowing upward either way. Intro and outro are not shown on desktop (outro: waiting for Medha). Icon paths moved to `Margins/iconPaths.ts`.
- 2026-11-30: Phase 8 step 2. Desktop renders `DeskLayout` (absolute, stage px) instead of the 3-column Stage; phones keep the Stage. Pages are 289 × 438 stage px inside a 10.5px blue frame (`--book-blue`, the open book's border + shadow), which fades with `--cover-ms` and is hidden when closed. Covers are the real `cover-front` / `cover-back` from content/raw (`vol-01.ts` points at them; nothing in content/raw renamed), drawn 300 × 459 (5.5 / 10.5 stage px past the page), no shadow, `brightness(.92)` at night. Band: `#1f5a52` (also on phones, it's the content colour), v3 look on desktop only (83% of the cover, 13 wide, four ribs, 6 past the cover). Laces crossfade over `--cover-ms` using the book's own re-centring rule. Lace and book float/tilt together (pivot on the book). Desktop drops the stack edges and the "pull the band" hint; the open book always loads the -2000 images.
- 2026-11-30: Phase 8 step 1. Desktop sits on a 1440×810 design stage scaled by `--s = min(vw/1440, vh/810)` (`useDesignStage`), positioned with calc(var(--s) * Npx), no transform: scale(). The day/night photos fill the whole viewport (full bleed), not only the stage. Theme: `html[data-theme]`, set before first paint by a small script in index.html (stored choice → prefers-color-scheme → light), key `sketchbook:theme`. New tokens: `--theme-ms`, `--switch-ms`, `--ease-overshoot`, and the v3 control/ink colours. Phase 8 work is on branch `phase-8-desk`, merged to main after step 5.
- 2026-11-29: real pages in: 16 spreads from `content/raw/manifest.json` (spread 4, the otter, is full-bleed). Each drawing faces its own real blank page (`NN-name-left`, an art side with `alt: ""` = decorative paper: skipped on phones and in the zoom view). Notes and labels (title + medium) are drafts written from looking at each drawing; replace with your own words. Cover, back cover and plain paper are still placeholders.
- 2026-11-29: dates removed: no `date` field, no date line above the book (its row is gone, `VERTICAL_RESERVE` 300 → 262), the timeline tip and grid caption show the title, the live region says `Spread 1 of 17, Cat and fish`. The intro shows `vol. 01 · 16 drawings`.
- 2026-11-29: `aspectRatio` 0.66 (pages are 1188 × 1800, stitched binding). `ArtSide.uprightRotationDeg`: spreads 1–3 are drawn sideways; only the Lightbox turns them upright, the book shows them as they are.
- 2026-11-29: single-page mode runs the same machine over a list of single pages (`content/mobile.ts`): cover, each spread's pages (blank left pages and a blank inside-back skipped; full-bleed = one wide page), back cover. The context exposes `toSpread` / `fromSpread`, so the URL, pill, timeline, grid, margins and lightbox still speak in spreads. Switching across 1000px remounts the book at the same spread.
- 2026-11-29: phones: swipe anywhere on the page (its direction decides), tap left/right half, a mostly vertical move scrolls instead; no corner peek. A turned page has no back (it turns away and is gone). Pinch on a page opens the lightbox.
- 2026-11-29: MobileCard replaces the stacked margins on phones (notes ⇄ label; intro/outro on the covers). The whole card is tappable, and a real "see the label / see the notes" button is the accessible control.
- 2026-11-29: reduced motion: flips and the cover opening are a 200ms crossfade (`--crossfade-ms`): the book lands at once and a snapshot of the old pages fades out on top.
- 2026-11-29: a11y: polite live region (`Spread 7 of 13, 14 July 2025, Orange season`; the pill no longer announces itself), Home/End, focus moves to Next after removing the band from the keyboard. The title button's name now starts with its visible text (axe label-in-name).
- 2026-11-29: added dev dependency `@axe-core/playwright` (approved).
- 2026-11-28: new machine action `GOTO` (instant, no flips, takes the band off, cancels any flip). Used by the grid. Timeline, Back/Forward and typed hashes use the animated `JUMP` (band comes off first if needed).
- 2026-11-28: history: settled flips `replaceState`; grid, timeline and the title `pushState` (via a `pushNext` flag on the book context). Back/Forward and typed hashes are handled on `popstate`/`hashchange`. Deep links fade the desk in over `--deeplink-fade-ms: 400ms`.
- 2026-11-28: the grid's "scale down from the book" is a measured FLIP of the current tile (book rect → tile rect), not `layoutId`: the book is a 3D-transformed element that stays mounted under the overlay.
- 2026-11-28: layout: the toolbar row is ‹ grid share zoom sound ›. On desktop the book reserves 300px of height for the chrome (`VERTICAL_RESERVE`), so at 1440×900 pages are 600px tall instead of 648px; the page never scrolls there (e2e checks 1100×760 and 1440×900).
- 2026-11-28: shortcuts now: G grid, Z zoom, M sound, Esc closes overlays; in the lightbox + / - / 0 zoom and the arrows pan. Arrow keys don't flip while an overlay is open. Home/End stay in Phase 6.
- 2026-11-28: lightbox shows both pages side by side when both have art, the whole wide image for full-bleed, and the largest srcset entry (2000px once real scans exist; placeholders top out at 1000px). It opens from the toolbar or Z only: double-click on the book would also flip twice. Zoom is disabled while the book is closed.
- 2026-11-28: sound plays only when switched on (default off, `localStorage` key `sketchbook:sound`) and after a first gesture; page turns vary pitch 0.95–1.05, opening a cover uses `cover-open`, the band `band-snap`. Missing files fail silently.
- 2026-11-28: share uses `navigator.share` when present, else copies the URL and toasts `link copied` (or `couldn't copy the link`).
- 2026-11-28: arrows end on the page at (x%, y%) as §9.4 says (agreed exception to the "nothing on top of page images" rule: a thin line, no text or stickers). Drawn with `mix-blend-mode: difference` so one stroke reads cream on the desk and pencil-dark on the paper.
- 2026-11-28: margins show the *settled* view: empty while a click/key/jump flip runs (old content out in 150ms), new content once it lands. During a drag the old notes stay until it lands, so a cancelled drag doesn't rewrite them. Jumps and queued flips stay empty until the final spread.
- 2026-11-28: write-on groups letters per word so lines only wrap between words; screen readers get the full note at once. Each letter fades up over 120ms. Arrows draw after the last letter, from 10px right of their note.
- 2026-11-28: arrow jitter is seeded by spread id + note + side, so an arrow keeps its shape across redraws and resizes.
- 2026-11-28: new tokens `--writeon-char-ms: 16ms`, `--margin-out-ms: 150ms`, `--arrow-draw-ms: 500ms`.
- 2026-11-28: band snap order: fly-off animation → 250ms pause → `BAND_REMOVED` and `OPEN` together. (Removing first unmounted the band and cancelled its own open timer.) Same result on screen.
- 2026-11-28: the band follows 65% of the pointer (rubbery), snaps when the band itself is >70px out, and flies off the way it was pulled (spec said +300 / 25deg; a leftward pull mirrors that). Its ends stay roughly anchored and the middle bows, so it reads as a stretched band, not a sliding strip.
- 2026-11-28: a plain click on the band, Enter/Space on it, the Next button or → all remove the band. Clicking the cover with the band on does nothing (the hint is there). Once off, the band stays off, even after closing the book again.
- 2026-11-28: both covers turn over `--cover-ms` (1100ms), and the book re-centres and its shadow widens over the same time. Inner pages keep `--flip-ms`.
- 2026-11-28: float and tilt apply to both closed covers (front and back). Tilt follows the pointer relative to the viewport centre, mouse only. Reduced motion: no float, no tilt, and the band fades instead of flying.
- 2026-11-28: the hint latches: once it has appeared after 2s idle it stays until the band is off, instead of hiding on every mouse move. Its 24px row under the book is always reserved, so nothing shifts when it appears.
- 2026-11-28: new tokens `--float-ms: 6s`, `--band-open-delay-ms: 250ms`, `--hint-delay-ms: 2s`. Band springs and distances live in `state/bandMath.ts`.
- 2026-11-28: added `.gitattributes` (`* text=auto eol=lf`). With `core.autocrlf=true`, checkouts were rewriting files to CRLF, which Prettier rejects.
- 2026-11-28: leaves are composited flat (`.leaves` has `perspective` but not `preserve-3d`; each leaf keeps its own 3D for front/back). Stacking is pure z-index, so two leaves can never z-fight. One shared `angle` motion value drives whichever leaf is live (flipping, dragged or peeking).
- 2026-11-28: drag release also **reverts** on a fast flick against the flip direction (>500px/s), even past halfway. The spec only defined the commit case.
- 2026-11-28: clicks anywhere on a page flip (left = back, right = forward); dragging only starts in the outer 18% strip. A press that moves >4px outside the strip does nothing. Peek: bottom outer 16% corner.
- 2026-11-28: the book re-centres (CSS transform transition, `--flip-ms`) during a click flip that opens or closes it, and once a drag lands. Phase 3 still owns the full cover/opening animation.
- 2026-11-28: book shadow is two page-sized halves that fade (opacity) instead of one element changing `left`, which counted as a 0.25 layout shift. Margin notes and label are keyed by spread id so they are replaced, not moved.
- 2026-11-28: reduced motion: flips land instantly for now (no rotation, no peek); Phase 6 adds the 200ms crossfade. No sound until there are sound files (Phase 5/7). Keyboard is ←/→ only (rest in Phase 6). Jumps animate but have no UI until the Timeline (Phase 5).
- 2026-11-28: timings come from tokens.css at runtime (`styles/tokens.ts`), new token `--jump-gap-ms: 60ms`. Springs (120/20 flip, 300/26 peek) and the 0.35 jump speed live in `state/flipMath.ts` as physics constants.
- 2026-11-28: prev/next are permanent round buttons **under** the book (not beside it: at 1440px the side columns would drop below their 180px minimum). Until Phase 3, "next" on the closed cover also removes the band (stand-in).
- 2026-11-28: `useBookSize` also caps the spread at `vw − 504px` on desktop so both margins keep their 180px minimum (matters at 1000–1300px). Below 1000px the spread is `min(92vw, vw − 48px)` so it stays inside the gutters. Width is read from `documentElement.clientWidth`: mobile `innerWidth` grows with overflow and fed back into the size.
- 2026-11-28: page pill shows `page {view} of {openCount}` (one "page" per open spread), `cover` / `back cover` when closed. The inside-back view has empty margins and no date.
- 2026-11-28: below 1000px (until Phase 6) the two-page spread scales down and the margins stack under it.
- 2026-11-28: top bar has a fixed height (`--topbar-h`) so the Instrument Serif swap can't push the book down. Layout tokens added: `--gutter`, `--topbar-h`, `--margin-gap`, `--control-size`, `--control-gap`, `--spine-w`.
- 2026-11-28: Phase 1 flips are instant: `BookProvider` answers every `FLIP_START` with `FLIP_END` in an effect. Phase 2 replaces that with the animated Leaf. The ±3 image window and ±2 eager-load window from 9.2 / section 5 are already in (`state/view.ts`).
- 2026-11-28: placeholders go to `content/placeholders/` (gitignored), not `content/raw/`, so raw stays real scans only. `process-images` reads both; a real scan with the same name wins.
- 2026-11-28: view numbering. `spreadCount = spreads.length + 1`: views 1..n are the authored spreads, view n+1 is the last page's verso + inside back cover (a real book has this spread), n+2 is the closed back. The last paper leaf's back is blank, not `insideBack` (the spec's rule would have shown `insideBack` twice).
- 2026-11-28: if the first spread has art on its left (or is full-bleed), it wins over `cover.insideFront` (the spec's rule would have dropped `spreads[0].left`).
- 2026-11-28: `bookMachine` state has two extra fields: `openCount` (so the reducer knows where the back cover is) and `queueSource` (queued jump flips stay fast). Queue holds target views; a non-adjacent target is skipped to instantly. Far jumps animate the last 6 flips before the target (pages near the destination), not the first 6.
- 2026-11-28: `CLOSE` jumps straight to view 1 and animates only the cover shutting. `OPEN` also works from the closed back cover. Status `unlocking` exists in the type but nothing sets it yet (Phase 3 can use it while the band is being dragged).
- 2026-11-28: missing images referenced in `vol-01.ts` fail `npm run images` (aspect-ratio problems only warn, as specced). srcset entries are never upscaled and are de-duplicated.
- 2026-11-28: dev tooling added alongside the section 2 stack: `@vitejs/plugin-react`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `eslint-config-prettier`, `globals`, `jsdom`, `@testing-library/dom`, `@testing-library/jest-dom`, `@types/*`. Node ≥ 22.18 (process-images imports `vol-01.ts` directly via Node's type stripping); CI uses Node 24.

## Known issues / follow-ups
<!-- Bugs or ideas found along the way that aren't part of the current phase -->
- Real scans are in `content/raw/` (~58 MB, 16 drawings + 15 `-left` pages, manifest, notes) and now used by `vol-01.ts`. Not committed yet.
- The quick-flick e2e test is marked timing-sensitive (2 retries): on a busy machine synthetic mouse moves can arrive too slowly to count as a flick.
- WebKit (iPhone) can't run on this Windows machine: Playwright's WebKit needs harfbuzz.dll. It was downloaded but not added as a project. It would run in CI on Linux (`npx playwright install --with-deps webkit`).
- JS is now 113 KB gzipped (budget 120 KB). Check what's heavy in Phase 7.
- `npm audit`: vitest / @vitest/mocker / tinypool (critical, dev-only) and sharp (high, build-time). Upgrading vitest is a major version bump; not done.
- Phase 5 feel to try by hand: the grid open animation (the current tile's outline scales with it mid-move), the timeline thumbs at 60% opacity, and whether 600px-tall pages on a 900px laptop feel too small.
- No sound files yet (`public/sounds/` is empty): Phase 7.
- Test setup resets the URL after each test (the app now writes the hash, which would otherwise turn the next test into a deep link).
- Phase 4 feel to try by hand: the arrow on spread 1 crosses the whole open spread to reach the right page and is fairly prominent; maybe a lighter stroke, or arrows only to the near page. Three notes take ~2s to write on before the arrow draws.
- Motion reads `prefers-reduced-motion` once per test module, so reduced-motion component tests live in their own files (e.g. `MarginNotes.reduced.test.tsx`).
- Phase 3 feel to try by hand: band resistance (65%) and the 70px snap on a trackpad; the 1100ms cover; whether 4deg tilt plus the bob is too much together.
- No `band-snap.mp3` / `cover-open.mp3` yet, so no sound (Phase 5/7).
- Phase 2 feel check by hand: corner peek is a whole-page 12° lift (as specced) and reads as subtle. Might want a bigger angle or a real corner curl.
- Headless Chrome (software rendering) shows occasional long frames at the end of a drag with no long JS tasks, i.e. paint cost, not code. Check on a real GPU: `PERF=1 npx playwright test -g "frame times" --project=desktop --workers=1` logs it, the DevTools performance panel is the real test.
- On the temporary stacked phone layout the margins shift content below them after a flip (CLS check skipped on mobile after flips). Goes away with MobileCard in Phase 6.
- Test setup polyfills `PointerEvent` (jsdom has none) and tests mock `matchMedia` (`src/test/matchMedia.ts`).
- Prettier skips `*.md` and `.claude/` so it doesn't reflow the docs' tables.
- `vol-01.ts` intro says "15 pages", which is a placeholder number. Fix it when the real scans go in.
- CI warns that `actions/checkout@v4`, `setup-node@v4`, `configure-pages@v5` and `upload-artifact@v4` target deprecated Node 20. They still run; bump versions in Phase 7.
- JS is currently 52 KB gzipped; budget is 120 KB.
- Fonts aren't preloaded yet (section 11, Phase 6). Margin text reflows slightly when they swap in; the book doesn't move.
- On mobile the stacked notes are still right-aligned. Phase 6 replaces them with MobileCard.
