# Sketchbook flipbook: project memory for Claude Code

A digital, faithful copy of Medha's real sky-blue sketchbook (with an elastic band), built as a React site
deployed to GitHub Pages at `https://itsmedha.github.io/sketchbook/`.

- **Full spec:** `PLAN.md`. Read only the sections the current task needs, not the whole file every time.
- **Where we are:** `PROGRESS.md`. Read it at the start of every session and update it at the end of every phase.

## Commands
- `npm run dev`: local dev server
- `npm run images`: process `content/raw/*.png` → `public/pages/*.webp` + `src/generated/images.json`
- `npm run typecheck` / `npm run lint` / `npm test` (Vitest) / `npm run e2e` (Playwright)
- `npm run build`: production build (runs `images` first)

## Hard rules
- Build **one phase at a time** (PLAN.md section 12). Stop after each phase and report. Never start the next phase on your own.
- **Never edit, crop or rename anything in `content/raw/`.** Those are Medha's real scans.
- **Never draw text or stickers on top of page images.** Only lighting effects (shading, shadows, lamp light).
- **No page-flip libraries** (turn.js, StPageFlip, react-pageflip). The flip is hand-built with CSS 3D + `motion`.
- Animate only `transform` and `opacity`. Every animation needs a `prefers-reduced-motion` fallback.
- Pure logic (`derive.ts`, `bookMachine.ts`, hash routing, commit/revert decisions) must have unit tests.
- Don't add dependencies that aren't in PLAN.md section 2 without asking first.

## Conventions
- TypeScript strict, function components, no `any`.
- CSS Modules per component + tokens in `src/styles/tokens.css`. No inline magic numbers for timings, use the tokens.
- Components stay small. Put logic in hooks (`src/hooks/`) and pure functions.
- Commit messages: `phase-N: short summary` (e.g. `phase-2: drag-to-flip with velocity commit`).

## Definition of done (every task)
1. `npm run typecheck && npm run lint && npm test` all pass.
2. If UI changed: run the dev server and check it in the browser (or with Playwright screenshots) at desktop and mobile widths.
3. `PROGRESS.md` updated.
4. Short summary to Medha: what changed, what to look at, anything you weren't sure about.
