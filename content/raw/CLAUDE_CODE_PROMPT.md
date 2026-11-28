Paste this into Claude Code from the sketchbook repo:

---
I've added my real sketchbook pages to `content/raw/` (see `content/raw/README.md` and `content/raw/manifest.json`).

Please update the content and plan to use them:
1. Replace the placeholder spreads in `content/vol-01.ts` with one spread per entry in `manifest.json`, in manifest order.
   - `layout: "single"`: `left` is the matching `NN-name-left.png` (as an art side with `alt: ""`), `right` is the drawing.
   - `layout: "full-bleed"`: use the single wide image.
   - Leave `date`, `notes` and `label` empty for now. I'll fill them in with /add-page later. Draft an `alt` for each drawing by looking at the image, and show me the list.
2. Set `aspectRatio` to 0.66 and note in PLAN.md that the binding is stitched (no spiral).
3. Add an optional `uprightRotationDeg` field to ArtSide. The Lightbox rotates those images upright. The book itself shows them exactly as they are on the page.
4. Never edit or re-export the PNGs in `content/raw/`.
5. Run `npm run images` and `npm run typecheck`, then stop and summarise.
---
