# Layout v2: pillow, cloud lamp and bottom bar

This supersedes the earlier header and charm-chain layout. Reference: `docs/design/site-layout-v2.html` (working page) and `docs/design/layout-v2-light.png` / `-dark.png`. Exact positions are in `docs/design/layout-v2.json`, on the 1440×810 design stage.

## What changed
- **Book and lace** are about 12% smaller and sit higher (lace 680px wide at top 60), leaving room for the **bottom bar**.
- **Bottom bar** (kept from the current site): a thumbnail strip, then the toolbar: ‹ | `page 8 of 16` | grid · share · zoom · sound | ›.
  - The **page number** now lives in the toolbar pill. The old top-right pill is gone.
  - Buttons are frosted: light `rgba(246,236,222,.66)`, dark `rgba(16,20,40,.5)`, with a 1.5px border and `backdrop-filter: blur(12px)`.
  - The current thumbnail is raised 6px with an ink outline.
- **Title** is live text set on the blue ruffled **pillow** (top-left): "head in the clouds" in Instrument Serif italic 23px `#2b3a5e`, with "vol. 01" in Space Mono 12px below it.
- **Date** is handwritten (Caveat 700, 27px), centred above the lace, with no chip.
- **Theme switch = cloud lamp on a cord** (top-right), replacing the charm chain:
  - light mode shows `cloud-off.webp` (white cloud)
  - dark mode shows `cloud-on.webp` (lit from inside, warm halo), plus a warm room glow near it
  - a cream cord runs from the top edge; pulling or clicking drops it 14px and springs back, then the theme toggles
  - it sways gently (±2deg over 6s) and pauses on hover
  - `<button aria-pressed>`, with the label "Switch on/off the cloud lamp"
- **Stickers**, as in Medha's mock:
  - dragonfly on the lace's top-left corner
  - pink lily on the left note's corner, ammonite at its bottom-left, lace bow lower-left
  - the real earphones: the right bud peeks out from under the left note, the plug tucks under the lace's bottom-left corner, and the cables run off the bottom edge
  - sage star on the right label
  - the clear CD tucked behind the label's top-right, held by a paperclip
  - the water lily under the label
  - Removed: the orchid, blush and gold stars, and the deep-pink lily.
- z-order: background → earphones → lace → book → lamp glow → CD, water lily → notes → other stickers → cloud lamp → bottom bar.

## Prompt for Claude Code
Read `public/stickers/LAYOUT-v2.md` and update the page to layout v2, using `docs/design/site-layout-v2.html` and `layout-v2.json` as the source of truth for positions. Keep the existing flip, thumbnails and toolbar logic, and restyle them as described. Replace the charm-chain switch with the cloud lamp. Don't edit any images. Stop and show me light and dark screenshots when done.
