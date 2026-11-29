# Lace frame around the sketchbook

A ruffled crochet trim, built from one continuous strip: straight along the sides and gathered into a soft fan at each corner, so there are no seams. Transparent background, and the gaps in the lace are see-through.

| File | Use |
|---|---|
| lace-frame-desktop-light.webp | open spread on desktop (2272 × 1803), used in BOTH themes |
| lace-frame-mobile-light.webp | single page on phones < 1000px (1192 × 1683), used in BOTH themes |
| frame-spec.json | the exact book box each image was built around |

## How it lines up with the book
Each image was built around a book box, the blue cover's outer edge. The lace sticks out past that box by the same amount on all four sides:
- **desktop:** book box 2000 × 1531, lace sticks out **6.8 % of the book width** on every side (136 px at that size)
- **mobile:** book box 1000 × 1491, lace sticks out **9.6 % of the book width** on every side (96 px)

## Prompt for Claude Code
Add the lace frame from `public/lace/` behind the sketchbook (this README). Reference mockups: `docs/design/lace-frame-*.jpg`.
1. Layer order: background → lace frame → book shadow → book. The frame is a sibling behind the book, not part of it, so it stays still while pages flip.
2. Size: `width: calc(var(--book-w) * 1.136)` on desktop (`* 1.192` on mobile), height auto. Centre it on the open book's box, so its inner edge tucks just under the blue cover.
   - While the book is closed, keep the frame at the open-spread size.
3. Shadow: `filter: drop-shadow(6px 12px 10px rgba(25,12,20,.35))`.
4. The lace stays the same colour in both themes: always use the `-light` files (the `-dark` files are unused). Use the mobile file under 1000px.
5. Text cards hug the outside of the frame with a 22px gap. The header row (title, date, page pill) sits above it.
6. `alt=""`, `aria-hidden="true"`, `decoding="async"`.
