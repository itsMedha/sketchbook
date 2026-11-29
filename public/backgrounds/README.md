# Light / dark backgrounds

**29 Nov 2026 (layout v3):** the light files were rebuilt calmer, because the golden-hour leaves read as busy
behind the notes. No sharpening any more. Two edge-preserving (bilateral) passes smooth the leaf speckle but
keep the branch outlines clean. The image is ~15% darker, with a slightly stronger vignette. Dark is unchanged.
Layout v3 also replaces the charm chain with a day/night switch and drops the lamp glow
(see `public/stickers/LAYOUT-v3.md`), which overrides those two bullets below.

| Mode | Scene | Desktop (1920×1080) | Mobile (1080×1920) | Text |
|---|---|---|---|---|
| Light | golden hour: tree tunnel at sunset | bg-light-desktop.webp | bg-light-mobile.webp | ink `#3a302c`, muted `#6e5f58` |
| Dark | blue hour: branches against a deep indigo sky | bg-dark-desktop.webp | bg-dark-mobile.webp | cream `#efe9dc`, muted `#c8c3b9` |

## Prompt for Claude Code
Add light and dark themes with these backgrounds.
- Theme lives on `<html data-theme="light|dark">`. The default comes from `prefers-color-scheme`, and the user's choice is saved in localStorage (inside a try/catch).
- Background: two stacked full-viewport layers (desktop files above 1000px, mobile files below), `object-fit: cover`, crossfading via opacity over 600ms when the theme changes. Text colours switch via CSS variables.
- Light mode text sits on soft frosted cards: `background: rgba(246,236,222,.62); backdrop-filter: blur(14px); border-radius: 18px`. This covers the title, date, page pill, margin notes and gallery label. In dark mode the cards are transparent.
- Dark mode is "lamp on": a warm radial glow centred on the book (`rgba(255,214,150,.3)`, `mix-blend-mode: screen`) fades in.
- The theme switch itself is the charm chain: see `public/charm-chain/README.md`. The lace frame swaps with the theme: see `public/lace/README.md`.
- Reduced motion: switch instantly, with no glow fade.
