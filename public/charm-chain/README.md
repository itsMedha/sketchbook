# Charm chain: the lamp pull-cord (theme switch), FINAL v3 (29 Nov 2026)

Two matching chains in warm gold (the sun's centre holds a single 8-point star with a diamond; the tassel is a single parchment-ivory tone) with aged ivory enamel and a silk tassel. Same metal, same enamel, same tassel and the same length, so they feel like one object that changes when it's pulled.

| File | Mode | Charms (top → bottom) |
|---|---|---|
| charm-chain-day.webp | light (golden hour) | moon · **sun** · tassel |
| charm-chain-night.webp | dark (blue hour) | star · **moon** · tassel |

The `.webp` files are about 800px tall, for the site. v3: charms as in v2, with a shorter chain. The `.png` files are full-size masters with transparency. Mockups: `docs/design/charm-chain-*.jpg`.

## Prompt for Claude Code
Replace the lamp pull-cord bead with the charm chain from `public/charm-chain/` (this README). Keep everything else as it is.
1. **Position:** it hangs from the very top edge, right side, about 110px from the right edge and left clear of the page pill. Height `clamp(220px, 33vh, 270px)` for the day chain on desktop, and 94% of that for the night chain so the charms stay the same size. About 200px on mobile. Width auto.
   - It must never overlap the label card. If space is short, shrink the chain.
2. **Theme** (backgrounds: `public/backgrounds/README.md`): light shows `charm-chain-day.webp`, dark shows `charm-chain-night.webp`.
3. **Light mode readability:**
   - a soft cast shadow: `filter: drop-shadow(14px 12px 4px rgba(40,18,12,.5))`
   - a subtle shaded corner behind it: a radial gradient at the top-right, `rgba(40,22,24,.35)` fading to transparent over about 450px, `pointer-events:none`
4. **Dark mode:** no cast shadow. Instead a warm glow, `filter: drop-shadow(0 0 12px rgba(255,214,150,.45))`.
5. **Interaction:**
   - The whole chain is one `<button aria-label="Switch to dark mode" aria-pressed="false">`, with the label and state updated per theme.
   - Pull by dragging the tassel down 30–40px, or click, or press Enter/Space. The chain stretches (scaleY up to 1.06, from the top) and springs back (stiffness 420, damping 12).
   - At the bottom of the pull, crossfade the day and night chains (250ms) and switch the theme.
6. **Idle sway:** ±2.5deg over 5s, `transform-origin: top center`. Pause it on hover.
7. **Reduced motion:** no sway or stretch, just crossfade.
