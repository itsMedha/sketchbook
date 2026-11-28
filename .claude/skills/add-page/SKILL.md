---
name: add-page
description: Add a new sketchbook spread from a PNG already in content/raw, with its date, notes and gallery label.
disable-model-invocation: true
argument-hint: [png-file-name] [single|full-bleed]
---

Add a spread to `content/vol-01.ts` for: $ARGUMENTS

1. Check the PNG exists in `content/raw/`. Never modify it.
2. Run `npm run images` and report any aspect-ratio warning for this file. A full-bleed image should be twice the width of a single page.
3. If Medha hasn't given them, ask for these in one message:
   - date
   - up to 3 notes: drawing / learned / i'd redo, each ≤ 8 words, lowercase
   - label: title, medium, time, where, and optionally soundtrack or sip
   - alt text: offer a draft she can edit, written from looking at the image
   - should any note point at a spot on the page? (arrow x/y in %)
4. Insert the spread in date order. Use the file name without extension as `src`, and a url-safe slug as `id`.
5. Run `npm run typecheck`, then show the final entry.
