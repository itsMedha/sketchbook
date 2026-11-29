# PLAN.md: Head in the Clouds, a digital sketchbook flipbook

> **For the coding agent:** this is the full spec. Build it **one phase at a time** (section 12).
> After each phase, stop. Run the checks for that phase and summarise what changed before starting the next.
> Don't add features that aren't in this file. If something is unclear, ask.

---

## 1. What we're building

A single-page website: an immersive, faithful digital copy of Medha's real sky-blue sketchbook (it has an elastic band).
Visitors pull the elastic band off, open the cover, and flip through the pages. Each page is a photo/scan of the real page.
Short handwritten-style notes and a gallery-style label sit in the empty space **outside** the book.

**Live URL (target):** `https://itsmedha.github.io/sketchbook/`
**Repo:** `itsMedha/sketchbook`

### Core principles
1. **The book is a faithful copy.** Page PNGs are shown as they are. No text, stickers or edits on the pages.
   The only things drawn over a page are lighting effects: spine shading, shadows during a flip, and the lamp light.
2. **Blank pages stay blank.** Many spreads are blank on the left and have art on the right. Keep it that way.
3. **Words live outside the book.** Notes on the left, gallery label on the right, date above the book.
4. **It should feel physical.** Weight, shadows, springy drag, paper sounds. Nothing should feel like a slideshow.
5. **Content is data.** Adding a page means adding a PNG and one entry in the content file, with no component changes.

---

## 2. Tech stack

| Concern | Choice |
|---|---|
| Build | Vite + React 18 + TypeScript (strict) |
| Animation | `motion` (Framer Motion): springs, drag, `AnimatePresence`, motion values |
| Styling | Plain CSS with CSS custom properties + CSS Modules. No Tailwind, no UI kit |
| Fonts | Self-hosted via `@fontsource/*`: Instrument Serif, Caveat, Space Mono |
| Routing | Hash-based, hand-rolled (`#/`, `#/p/7`), so it works on GitHub Pages |
| Images | `sharp` build script → WebP at 3 sizes + metadata JSON |
| Tests | Vitest + React Testing Library (logic and components), Playwright (e2e + screenshots) |
| Lint | ESLint + Prettier |
| Deploy | GitHub Actions → GitHub Pages (`actions/deploy-pages`) |

**Do not use** a page-flip library (turn.js, StPageFlip, react-pageflip). The flip is hand-built with CSS 3D transforms. That's the point of the project.

---

## 3. Repo structure

```
sketchbook/
├─ PLAN.md
├─ README.md                    # GIF demo, how to add pages, credits
├─ content/
│  ├─ raw/                      # Medha's original PNGs (git-tracked, source of truth)
│  │  ├─ cover.png
│  │  ├─ back-cover.png
│  │  ├─ paper-blank.png        # photo of one real blank page
│  │  └─ 2026-07-14-orange-season.png ...
│  └─ vol-01.ts                 # the book's content (typed, see section 4)
├─ scripts/
│  ├─ process-images.mjs        # raw PNG → public/pages/*.webp + src/generated/images.json
│  └─ make-placeholders.mjs     # generates fake pages so dev can start before real scans exist
├─ public/
│  ├─ pages/                    # generated, gitignored
│  ├─ sounds/                   # page-turn-1..3.mp3, band-snap.mp3, cover-open.mp3
│  └─ og-image.png
├─ src/
│  ├─ main.tsx
│  ├─ App.tsx
│  ├─ content/types.ts          # Book, Spread, PageSide types
│  ├─ content/derive.ts         # spreads → leaves (pure, unit-tested)
│  ├─ state/bookMachine.ts      # reducer + types (pure, unit-tested)
│  ├─ state/BookContext.tsx
│  ├─ hooks/                    # useHashRoute, useKeyboard, useReducedMotion, usePreload, useSound, usePointerLight
│  ├─ components/
│  │  ├─ Stage/                 # full-viewport desk, 3-column layout
│  │  ├─ Book/                  # Book, Leaf, PageFace, StackEdges, SpineShade
│  │  ├─ Cover/                 # CoverFront, ElasticBand
│  │  ├─ Margins/               # MarginNotes, GalleryLabel, DateLine, NoteArrows
│  │  ├─ Timeline/
│  │  ├─ Toolbar/
│  │  ├─ GridView/
│  │  ├─ Lightbox/
│  │  └─ MobileCard/
│  ├─ styles/tokens.css
│  ├─ styles/global.css
│  └─ generated/images.json     # written by process-images (gitignored)
├─ tests/e2e/*.spec.ts
└─ .github/workflows/deploy.yml
```

---

## 4. Content model

Medha thinks in **spreads**: what you see when the book is open. Author the content as spreads and derive the physical leaves in code.

```ts
// src/content/types.ts
export type ArtSide = { kind: 'art'; src: string; alt: string; half?: 'left' | 'right' };
export type BlankSide = { kind: 'blank' };
export type PageSide = ArtSide | BlankSide;

export type NoteKey = 'drawing' | 'learned' | 'redo';

export interface Spread {
  id: string;                         // url-safe, e.g. "orange-season"
  date?: string;                      // display string, e.g. "14 july 2026"
  layout: 'single' | 'full-bleed';
  // single: left defaults to blank, right is the art
  left?: PageSide;
  right?: PageSide;
  // full-bleed: one wide image split across both pages
  image?: { src: string; alt: string };
  notes?: Partial<Record<NoteKey, string>>;   // each ≤ ~8 words, lowercase
  label?: {
    title: string;
    medium?: string;
    time?: string;
    where?: string;
    soundtrack?: string;
    sip?: string;
  };
  arrows?: { note: NoteKey; side: 'left' | 'right'; x: number; y: number }[]; // x/y = % of that page
}

export interface Book {
  title: string;               // "head in the clouds"
  volume: string;              // "vol. 01"
  years: string;               // "2025–26"
  aspectRatio: number;         // single page width / height, taken from the scans
  cover: { front: string; back: string; insideFront?: PageSide; insideBack?: PageSide; bandColor: string };
  paper: string;               // paper-blank.png, used for every blank side
  intro: { left: string[]; right: string };      // shown in the margins while closed
  outro: { message: string; links: { label: string; href: string }[] };
  spreads: Spread[];
}
```

```ts
// content/vol-01.ts (example)
export default {
  title: 'head in the clouds',
  volume: 'vol. 01',
  years: '2025–26',
  aspectRatio: 0.66,     // real pages are 1188 × 1800; the binding is stitched (no spiral)
  cover: { front: 'cover', back: 'back-cover', bandColor: '#1f2a44' },
  paper: 'paper-blank',
  intro: { left: ['vol. 01', '2025–26', '48 pages'], right: 'small blue sketchbook. went everywhere with me.' },
  outro: { message: 'thanks for flipping', links: [{ label: 'portfolio', href: 'https://itsmedha.github.io/head-in-the-clouds/' }] },
  spreads: [
    {
      id: 'orange-season',
      date: '14 july 2026',
      layout: 'single',
      right: { kind: 'art', src: '2026-07-14-orange-season', alt: "Graphite study of hands peeling an orange" },
      notes: { drawing: "mom's hands, peeling oranges", learned: 'knuckles are just boxes', redo: 'the thumb. always the thumb.' },
      label: { title: 'Orange season', medium: 'graphite', time: '40 min', where: 'balcony' },
      arrows: [{ note: 'redo', side: 'right', x: 62, y: 48 }],
    },
    {
      id: 'monsoon-street',
      date: '2 aug 2026',
      layout: 'full-bleed',
      image: { src: '2026-08-02-monsoon-street', alt: 'Ink and wash street scene in the rain across two pages' },
      label: { title: 'Monsoon street', medium: 'ink + wash', time: '2 hrs' },
    },
  ],
} satisfies Book;
```

### 4.1 Deriving leaves (`derive.ts`, pure function, must be unit-tested)

A **leaf** is one physical sheet. Its **front** shows on the right when unturned, and its **back** shows on the left once turned.

```
Spread 0 (cover closed):       [ —      | cover.front ]
Spread 1 (first open spread):  [ insideFront | spreads[0].right ]
Spread k:                      [ spreads[k-1].left | spreads[k-1].right ]
Last (closed, back):           [ back cover ]
```

- Normalise every spread to `{ left: PageSide, right: PageSide }`.
  `single` without `left` → `left = blank`. `full-bleed` → `left = {art, half:'left'}`, `right = {art, half:'right'}`.
- Leaf 0: `front = cover.front`, `back = insideFront ?? blank`.
- Leaf j (j ≥ 1): `front = spreads[j-1].right`, `back = spreads[j].left` (or `insideBack ?? blank` after the last spread).
- Final leaf: `front = insideBack ?? blank`, `back = cover.back`.
- Export `deriveLeaves(book): Leaf[]` and `spreadCount(book)`.
- Tests: single, full-bleed, a mix, an empty book, and confirming that a full-bleed image's halves land on facing pages.

### 4.2 Rendering halves of a full-bleed image
Both halves use the same `<img>` source inside an `overflow:hidden` page: `width:200%`, with `left:0` for the left half and `left:-100%` for the right half.
Never crop the files themselves.

---

## 5. Image pipeline

`scripts/process-images.mjs` (run with `npm run images`, and also as `prebuild`):
1. Read `content/raw/*.png`.
2. For each file, output `public/pages/<name>-{400,1000,2000}.webp` (quality 82) plus `<name>-thumb.webp` (160px wide).
3. Write `src/generated/images.json` with `{ [name]: { w, h, dominant: '#hex', srcset: {...} } }`. Get `dominant` from `sharp().stats()`.
4. Warn (don't fail) if a single page's aspect ratio is more than 2% off `book.aspectRatio`, or a full-bleed image is more than 2% off `2 × aspectRatio`.

`scripts/make-placeholders.mjs` generates about 12 fake pages, a cover and paper so all phases can be built before the real scans arrive.

**Loading rules**
- `<img decoding="async">` with `srcset`/`sizes`, and the `dominant` colour as background until it loads (no blank flashes).
- Eagerly load the current spread ±2 spreads. Everything else is loaded when the user gets near it.
- The cover and first spread are `fetchpriority="high"`.

---

## 6. Visual design tokens (`styles/tokens.css`)

```css
:root {
  /* desk */
  --desk: #1c2033;            /* deep navy, like the inspo */
  --desk-ink: #efe9dc;        /* cream text on the desk */
  --desk-ink-muted: #a9a6b8;
  /* book */
  --cover-sky: #8fb8de;       /* fallback; real cover is the photo */
  --paper: #f3eee3;           /* fallback; real paper is paper-blank.png */
  --page-radius: 3px 10px 10px 3px;
  /* type */
  --font-title: 'Instrument Serif', serif;   /* italic for titles */
  --font-hand: 'Caveat', cursive;            /* notes, dates */
  --font-mono: 'Space Mono', monospace;      /* labels, page pill */
  /* motion */
  --flip-ms: 750ms;
  --ease-page: cubic-bezier(.645, .045, .355, 1);
  --cover-ms: 1100ms;
  --panel-ms: 320ms;
}
```

- Add a subtle **paper grain** overlay on the desk (tiny tiled noise PNG, 4% opacity).
- Book shadow: a large, soft, offset `box-shadow` under the closed book. When it opens, the shadow widens.
- All margin text is cream on navy. Notes in `--font-hand` at 22–26px, label in `--font-mono` at 12–13px.

---

## 7. Layout (desktop ≥ 1000px)

```
┌──────────────────────────────────────────────────────────────────┐
│ head in the clouds · vol. 01                       [ page 7/48 ] │
│                                                                  │
│  margin notes        14 july 2026          gallery label         │
│  ✎ drawing      ┌──────────┬──────────┐    ┌──────────────┐      │
│  💡 learned  ───▶│  blank   │   art    │    │ Orange season│      │
│  ⌫ i'd redo      └──────────┴──────────┘    │ medium  ...  │      │
│                                             └──────────────┘      │
│              [thumb][thumb][THUMB][thumb][thumb]                 │
│                   ( ⊞ )  ( ⇪ )  ( ⌕ )  ( ♪ )                     │
└──────────────────────────────────────────────────────────────────┘
```

- CSS grid: `minmax(180px, 1fr) auto minmax(180px, 1fr)`.
- Book size: the open spread fits within `min(70vw, 1100px)` wide and `72vh` tall, keeping the aspect ratio. Compute it in one hook (`useBookSize`) and expose it as CSS variables `--page-w` and `--page-h`.
- While closed, the book (cover only, one page wide) sits centred. While opening, it slides right by half a page width, so the open spread ends up centred. This is how real books behave.
- Notes are vertically centred and right-aligned against the book. The label is vertically centred and left-aligned.

---

## 8. Book state machine (`state/bookMachine.ts`)

```ts
type Status = 'closed' | 'unlocking' | 'locked-open' /* band off, cover shut */ | 'opening' | 'open' | 'closing';
interface BookState {
  status: Status;
  bandOff: boolean;
  spread: number;            // 0 = closed front, 1..n = open spreads, n+1 = closed back
  flip: null | { leaf: number; dir: 'fwd' | 'back'; source: 'click' | 'drag' | 'jump' };
  queue: number[];           // for fast multi-page jumps
}
type Action =
  | { type: 'BAND_REMOVED' } | { type: 'OPEN' } | { type: 'CLOSE' }
  | { type: 'FLIP_START'; dir: 'fwd' | 'back'; source: 'click' | 'drag' }
  | { type: 'FLIP_END'; committed: boolean }
  | { type: 'JUMP'; to: number };
```

- Ignore `FLIP_START` while a flip is running, except for keyboard or click input: allow **one** queued flip, so quick clicks feel responsive.
- `JUMP` to a far spread: animate up to 6 quick flips (`--flip-ms` × 0.35, 60ms apart), then set the final spread directly.
- Unit-test every transition, including the edge cases: flipping back from spread 1 closes the book, flipping forward from the last spread closes onto the back cover, and nothing can flip while the band is on.

---

## 9. Feature specs

### 9.1 Closed book and elastic band (`Cover/`)
- **Idle float:** the closed book bobs `y: ±4px`, `rotateZ: ±0.4deg`, over 6s, looping with easeInOut. It stops on hover.
- **Cover:** `cover.png` (the real photo). A slight 3D tilt follows the pointer (max 4deg) for depth.
- **Elastic band:** a vertical strip (`bandColor`, 10px wide, with a subtle sheen line) about 78% across the cover, wrapping over the top and bottom edges.
  - Draggable horizontally (`drag="x"`, elastic constraints). While dragging, it stretches: `scaleY` grows a little and it gets a slight curve (SVG path control point follows the drag).
  - Released past **70px** → **snap off**: fast spring away (x +300, rotate 25deg, opacity 0), play `band-snap.mp3`, dispatch `BAND_REMOVED`, then open automatically after 250ms.
  - Released before 70px → springs back with a wobble (stiffness 600, damping 12).
  - Keyboard: the band is a `<button aria-label="Remove elastic band">`. Enter or Space removes it.
  - Hint text under the book: `pull the band to open`. It fades in after 2s idle and pulses gently.
- **Opening:** the cover leaf rotates `0 → -180deg` around its left edge over `--cover-ms` with `--ease-page`. At the same time the book translates to centre (section 7) and the shadow widens. Play `cover-open.mp3`.
- **Back cover:** flipping past the last spread closes onto `back-cover.png`. The margins show the outro (9.4).

### 9.2 The flip (`Book/Leaf.tsx`), the most important piece
**Structure:**
```
.book (perspective: 2200px; transform-style: preserve-3d)
  .stack-left  (StackEdges)   .stack-right (StackEdges)
  .leaves
    .leaf[j]  (position:absolute; right half; transform-origin: left center; transform-style: preserve-3d)
      .face.front  (backface-visibility:hidden)
      .face.back   (backface-visibility:hidden; transform: rotateY(180deg))
      .shade       (gradient overlay, opacity driven by angle)
  .spine-shade (fixed gradient down the middle, multiply)
```
- Unturned leaves: `rotateY(0)`. Turned: `rotateY(-180deg)`.
- **z-index:** unturned leaf j → `n - j`; turned leaf j → `j`; the leaf currently turning → `n + 10`.
- Drive the angle with a `motion` `useMotionValue(angle)`. Derive from it:
  - **Front shade:** linear-gradient from the spine, opacity `sin(angle) * 0.35`.
  - **Back shade:** the mirror of the front shade.
  - **Cast shadow** on the page underneath: opacity `sin(angle) * 0.25`, width scaling with the angle.
  - A slight **lift:** `translateZ(sin(angle) * 20px)` and a tiny `rotateX(sin(angle) * 1.5deg)`, so the page doesn't look like a flat card.
- **Click / keyboard flip:** animate the angle `0 → -180` (or back) over `--flip-ms`, `--ease-page`. Play a random `page-turn-{1..3}.mp3` with playbackRate 0.95–1.05.
- **Drag to flip** (pointer events on the outer 18% of each page, with the cursor shown as `grab`):
  - Angle = map pointer x from the outer edge to the far edge onto `0 → -180`.
  - On release: commit if `|angle| > 90` **or** horizontal velocity is above 500px/s in the flip direction. Otherwise spring back.
  - Commit and revert both use a spring (stiffness 120, damping 20) for a natural settle.
  - **Corner peek:** hovering the bottom-right corner lifts the page 12deg as an invitation. Mirror it on the left page for going back.
- Only leaves within ±3 of the current spread render their images. The rest render paper only. Set `will-change: transform` only while a leaf is animating.
- Click zones: left page = back, right page = forward. Clicks on the art itself in the open state open the Lightbox only via the toolbar or double-click, so they don't conflict with flipping.

### 9.3 Page stack edges (`StackEdges.tsx`)
- On each side, draw up to 6 thin layers (2px apart, slightly darker paper colour, 1px border) to suggest the thickness of the remaining pages.
- Layer count = `ceil(pagesOnThatSide / totalPages * 6)`. It updates as you flip, with each layer sliding in or out.

### 9.4 Margins (`Margins/`)
All margin content is keyed to the current spread and swaps with `AnimatePresence mode="wait"`.

- **DateLine** (above the book, centred): `--font-hand`, 20px, cream at 80%. Crossfades with a 4px y-shift.
- **MarginNotes** (left), for each present note in the order drawing → learned → redo:
  - Small mono label with an icon (pencil / lightbulb / eraser), then the note in `--font-hand`.
  - **Write-on effect:** after the flip settles (wait for `FLIP_END`), reveal characters with a 16ms stagger (opacity 0→1, y 2→0), and let one note finish before the next starts. Skip it with reduced motion.
  - On page change, the old notes fade out quickly (150ms) before the flip finishes.
- **GalleryLabel** (right): a card with a thin cream border, title in `--font-title` italic at 20px, and rows of `key — value` in mono. It slides up 12px and fades in after the flip. Only rows that exist are shown.
- **NoteArrows:** for each `arrows[]` entry, draw a hand-drawn-looking SVG path (quadratic curve with slight jitter) from the matching note's right edge to `(x%, y%)` of that page. Compute positions with `getBoundingClientRect` in an overlay SVG covering the stage. Animate the stroke with `pathLength 0→1` over 500ms after the write-on finishes. Desktop only. Recompute on resize.
- **Full-bleed spreads:** both margins fade to 35% opacity and the label shrinks to title-only, so the art takes over. Hovering a margin brings it back to 100%.
- **Closed (front):** left shows `intro.left` lines, right shows `intro.right`, and the hint sits under the book.
- **Closed (back):** left shows the `outro.message` in `--font-title` italic, right shows the `outro.links` as label rows.

### 9.5 Top bar
- Left: `title · volume` in `--font-title` italic. Clicking it closes the book and goes to `#/`.
- Right: a page pill (`page 7 of 48`) in mono, inside a rounded cream-outline pill.

### 9.6 Timeline (`Timeline/`)
- A row of thumbnails (`-thumb.webp`) under the book, one per spread. Full-bleed spreads get a double-width thumbnail.
- The current spread is raised 4px and outlined in cream. Hovering a thumbnail shows its date in a tooltip.
- Click → `JUMP`. The row scrolls horizontally if it overflows, keeping the current thumbnail in view.

### 9.7 Toolbar (`Toolbar/`)
Four round 40px buttons, cream outline, icon only, each with an `aria-label` and a tooltip:
1. **Grid view:** toggles GridView.
2. **Share:** `navigator.share({ url })` where available, otherwise copy the URL to the clipboard and show a toast saying `link copied`.
3. **Zoom:** opens the Lightbox for the current spread.
4. **Sound:** toggles sound on/off (default **off**). Save the setting in `localStorage` inside a try/catch.

### 9.8 Grid view (`GridView/`)
- An overlay on the desk showing all spreads as small two-page thumbnails in a responsive grid, each with its date.
- Opens by scaling down from the book's position (shared layout animation with `layoutId`).
- Click → `JUMP` with no flip sequence, then the grid closes. `Esc` closes it. Focus is trapped while it's open and returns to the toolbar when it closes.

### 9.9 Lightbox (`Lightbox/`)
- Shows the current art at full resolution (`-2000.webp`) on a darker desk overlay, full bleed if needed.
- Wheel or pinch zooms (1x–4x), drag pans, double-click toggles between 1x and 2.5x.
- `Esc` or the close button closes it. For full-bleed spreads, show the whole wide image.

### 9.10 Routing (`useHashRoute`)
- `#/` = closed front cover. `#/p/:n` = open at spread n (1-based). `#/end` = back cover.
- Opening a deep link loads with the band already off and the book open at that spread (no forced intro), with a short 400ms fade-in.
- Flips update the hash with `history.replaceState`. Jumps from the grid, timeline and share use `pushState`, so the back button works sensibly.

### 9.11 Sound (`useSound`)
- Preload small MP3s (each under 30KB, CC0, credited in the README).
- Never play before the first user gesture. Never play with reduced motion unless sound was explicitly turned on.

### 9.12 Lamp light (`usePointerLight`)
- A radial gradient overlay over the whole stage (`mix-blend-mode: soft-light`, warm white, radius about 45vmax) that follows the pointer with a lerp (factor 0.08) in a rAF loop.
- Disabled on touch devices and with reduced motion.

---

## 10. Mobile (< 1000px) and tablets

- **Single-page mode:** show one page at a time, so the book takes about 92vw. Each page turns with the same Leaf component, using the left edge as the hinge, and a turn reveals the next page.
  - **Blank left pages are skipped in single-page mode**, so mobile users never land on an empty screen. Full-bleed spreads are shown as the wide image in landscape-style framing (pinch to zoom).
- Swipe left/right using pointer events. The swipe drives the same angle motion value, with the same commit rules as drag-to-flip.
- Date and page pill sit above the book.
- **MobileCard** sits under the book: an index card with two faces, `notes` and `label`. Tapping it flips the card in 3D. No arrows on mobile.
- The timeline becomes a horizontally scrollable strip. The toolbar stays.
- The elastic band works with touch drag, using the same 70px threshold.

---

## 11. Accessibility, motion and performance

**Accessibility**
- The book is a `<section aria-roledescription="book" aria-label="head in the clouds, vol. 01">`.
- A polite live region announces `Spread 7 of 24, 14 July 2026, Orange season`.
- Every art image has its `alt` from the content file. Blank pages are `alt=""`.
- **Keyboard:**
  - `←` / `→` flip, `Home` / `End` go to the cover or back cover.
  - `G` opens the grid, `Z` zoom, `M` sound, `Esc` closes overlays.
  - Focus styles are visible (cream 2px outline).
- All controls are real `<button>`s.

**Reduced motion** (`prefers-reduced-motion: reduce`):
- No float, lamp light, write-on, arrows-draw or tilt.
- Flips become a 200ms crossfade, the band fades out, and the cover crossfades open.

**Performance budgets** (check with Lighthouse on the deployed site, mobile profile):
- LCP < 2.5s, CLS < 0.02, total JS < 120KB gzipped.
- Only `transform` and `opacity` animate. No layout thrash in pointer handlers: read rects once per gesture.
- Fonts: `font-display: swap`, preload Caveat and Instrument Serif.

---

## 12. Phases (build in order; stop after each one)

### Phase 0: Scaffold and pipeline
- Vite + React + TS strict, ESLint, Prettier, Vitest, Playwright, folder structure from section 3.
- `make-placeholders.mjs` + `process-images.mjs` working. `content/vol-01.ts` with about 10 placeholder spreads (mixed single and full-bleed).
- `types.ts`, `derive.ts` + tests, `bookMachine.ts` + tests.
- GitHub Actions deploy workflow with `base: '/sketchbook/'` in `vite.config.ts`.
- ✅ **Done when:** `npm run dev` shows a blank navy stage, `npm test` passes, and a push deploys to Pages.

### Phase 1: Static book and layout
- Stage grid, `useBookSize`, Book rendering the derived leaves at their rotations with no animation, plus prev/next buttons.
- Full-bleed halves render correctly. Blank sides use the paper image.
- DateLine, MarginNotes and GalleryLabel render statically. Top bar and page pill.
- ✅ **Done when:** every spread can be reached with the buttons, both page types look right, and nothing shifts while images load.

### Phase 2: The flip
- Animated click/keyboard flips with the angle motion value, shading, cast shadow, lift and z-ordering.
- Drag-to-flip with velocity commit and spring back, corner peek on hover, StackEdges.
- The queued-flip rule from section 8.
- ✅ **Done when:** flipping fast in both directions never shows z-fighting or a wrong page, and drag feels physical at 60fps (check the Chrome performance panel).

### Phase 3: Cover, band, open/close
- Closed state, idle float, cover tilt, elastic band drag and snap, opening/closing animation with the book re-centring.
- Back-cover close.
- ✅ **Done when:** the full journey band → open → flip to the end → back cover → flip back → front cover works without glitches.

### Phase 4: Living margins
- Write-on notes, label slide-in, NoteArrows, full-bleed dimming, intro and outro margin states.
- ✅ **Done when:** margins only animate after a flip settles, and arrows land on the right spot at three different window sizes.

### Phase 5: Navigation and extras
- Hash routing + deep links, Timeline, GridView (shared layout), Toolbar, Share, Lightbox, Sound.
- ✅ **Done when:** a link to `#/p/5` opens directly on spread 5, browser back/forward behaves, and the grid and lightbox are fully keyboard-usable.

### Phase 6: Mobile, accessibility, reduced motion
- Single-page mode, swipe, MobileCard, the reduced-motion fallbacks, live region, keyboard shortcuts, focus management.
- ✅ **Done when:** it works on a real phone (iOS Safari + Android Chrome), passes axe checks with no serious issues, and stays fully usable with reduced motion on.

### Phase 8: The desk (layout v3), built before Phase 7
- Replaces the **desktop** look (≥ 1000px) with the approved v3 design for the open and the closed book; behaviour stays the same and mobile is unchanged.
- Source of truth: `public/stickers/LAYOUT-v3.md`; how it maps onto the code: `docs/design/BUILD-v3.md`; working reference: `docs/design/site-v3-final.html`.
- Steps (stop for review after each): 1. scaling 1440×810 stage + day/night theme and switch; 2. book + wide/tall lace, plain cover, green band, crossfade; 3. left card (label) + right page (notes) as SVG with write-on and arrows, star and dragonfly; 4. frosted pill, switch and bottom bar, closed states; 5. checks.
- ✅ **Done when:** open and closed, light and dark, match `docs/design/v3-{open,closed}-{light,dark}.png` at 1440×810, and typecheck, lint, unit and e2e all pass.

### Phase 7: Polish and launch
- Lamp light, desk grain, sound files, OG image (cover photo on the navy desk, 1200×630), meta tags, favicon (a tiny cloud).
- Swap in the real scans, write the real notes, run Lighthouse and fix anything over budget.
- README: demo GIF, "how to add a page" in 3 steps, tech notes (how the flip works), credits.
- ✅ **Done when:** Lighthouse mobile scores are 90+ on Performance and Accessibility, and sharing the link on WhatsApp shows the preview image.

---

## 13. Tests

- **Unit (Vitest):** `deriveLeaves`, `bookMachine` transitions, angle → commit decision function, hash parse/format.
- **Component (RTL):** MarginNotes renders only present notes, GalleryLabel hides missing rows, Toolbar buttons have labels.
- **E2E (Playwright):**
  - Remove the band using the keyboard → book opens → `→` ×3 → URL is `#/p/3`.
  - A deep link loads the correct spread.
  - The grid opens and jumping works.
  - Reduced-motion project: flipping still works.
  - Mobile viewport project: swipe flips and blank left pages are skipped.
  - Screenshot baselines of the closed cover, a single spread and a full-bleed spread.

---

## 14. How Medha adds a new page (keep this flow working)

1. Drop `YYYY-MM-DD-slug.png` into `content/raw/` (same crop and proportions as the others; double width for full-bleed).
2. Add one spread entry to `content/vol-01.ts` with the date, notes and label.
3. `git push`. The Action processes the images and redeploys.

---

## 15. Out of scope (for now)

Guestbook / visitor doodles (needs a backend), multiple volumes on a shelf, month edge tabs, a CMS.
Design the code so a `volumes[]` array and a shelf view could be added later, but don't build them.
