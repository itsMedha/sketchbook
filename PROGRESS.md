# Progress

| Phase | Status | Notes |
|---|---|---|
| 0: Scaffold and pipeline | ✅ done | 44 unit tests + e2e green. Live at https://itsmedha.github.io/sketchbook/ (Pages source: GitHub Actions) |
| 1: Static book and layout | ⬜ not started | |
| 2: The flip | ⬜ not started | |
| 3: Cover, band, open/close | ⬜ not started | |
| 4: Living margins | ⬜ not started | |
| 5: Navigation and extras | ⬜ not started | |
| 6: Mobile, a11y, reduced motion | ⬜ not started | |
| 7: Polish and launch | ⬜ not started | |

Status key: ⬜ not started · 🟡 in progress · ✅ done

## Decisions log
<!-- One line per decision that changes PLAN.md, newest first. e.g. "2026-12-02: band threshold 70px → 55px, felt too stiff on trackpad" -->
- 2026-11-28: placeholders go to `content/placeholders/` (gitignored), not `content/raw/`, so raw stays real scans only. `process-images` reads both; a real scan with the same name wins.
- 2026-11-28: view numbering. `spreadCount = spreads.length + 1`: views 1..n are the authored spreads, view n+1 is the last page's verso + inside back cover (a real book has this spread), n+2 is the closed back. The last paper leaf's back is blank, not `insideBack` (the spec's rule would have shown `insideBack` twice).
- 2026-11-28: if the first spread has art on its left (or is full-bleed), it wins over `cover.insideFront` (the spec's rule would have dropped `spreads[0].left`).
- 2026-11-28: `bookMachine` state has two extra fields: `openCount` (so the reducer knows where the back cover is) and `queueSource` (queued jump flips stay fast). Queue holds target views; a non-adjacent target is skipped to instantly. Far jumps animate the last 6 flips before the target (pages near the destination), not the first 6.
- 2026-11-28: `CLOSE` jumps straight to view 1 and animates only the cover shutting. `OPEN` also works from the closed back cover. Status `unlocking` exists in the type but nothing sets it yet (Phase 3 can use it while the band is being dragged).
- 2026-11-28: missing images referenced in `vol-01.ts` fail `npm run images` (aspect-ratio problems only warn, as specced). srcset entries are never upscaled and are de-duplicated.
- 2026-11-28: dev tooling added alongside the section 2 stack: `@vitejs/plugin-react`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `eslint-config-prettier`, `globals`, `jsdom`, `@testing-library/dom`, `@testing-library/jest-dom`, `@types/*`. Node ≥ 22.18 (process-images imports `vol-01.ts` directly via Node's type stripping); CI uses Node 24.

## Known issues / follow-ups
<!-- Bugs or ideas found along the way that aren't part of the current phase -->
- Prettier skips `*.md` and `.claude/` so it doesn't reflow the docs' tables.
- `vol-01.ts` intro says "15 pages", which is a placeholder number. Fix it when the real scans go in.
- CI warns that `actions/checkout@v4`, `setup-node@v4`, `configure-pages@v5` and `upload-artifact@v4` target deprecated Node 20. They still run; bump versions in Phase 7.
- JS is currently 46 KB gzipped (React + fonts CSS only); budget is 120 KB.
