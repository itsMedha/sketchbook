# Notes: FINAL (29 Nov 2026)

> **30 Nov update:** the closed book shows **no notes**, so `left-card-closed.*` and `right-page-closed.*` are unused.
> The open-view look is `left-card-open.*` + `right-page-open.*`. Spec: `public/stickers/LAYOUT-v3.md`.

Medha approved these. **Don't restyle them.** Change only the words, which come from `content/vol-01.ts`.

| File | What | Approved as shown |
|---|---|---|
| `left-card-open.svg` / `.png` | left card on an open page: star + paperclip card, title + label rows (`spread.label`) | ✅ "Spider girl" card |
| `right-page-closed.svg` / `.png` | right page on the closed cover: lined page + lily + shell, `book / inside / when` | ✅ |
| `left-card-closed.svg` / `.png` | left card on the closed cover: `book.intro.right`, handwritten | same locked style |
| `right-page-open.svg` / `.png` | right page on an open page: `drawing / learned / i'd redo` (`spread.notes`) | same locked style |

- **SVGs are self-contained:** paper, star, page group and fonts (Caveat 600/700, Space Mono) are built in, so they look identical anywhere.
- **PNGs are 4× their on-screen size.**
- **On-screen size and position (1440×810 stage):**
  - Left card + star: 252×198 at left 70, top 252. That puts the card at left 86, top 312, w 229 and the star at left 78, top 282, w 84.
  - Right page: 247.5×280 at left 1108.2, top 247.6.
- **On the site the text is live**, not baked in: rebuild it from these numbers (see `public/stickers/LAYOUT-v3.md` and `docs/design/layout-v3.json`).
  - Card text (viewBox 460×297):
    - Title: Caveat 700 46u at (158, 76).
    - Rows: label Space Mono 19u at x 40, value Caveat 600 34u right-aligned at x 420, baselines 136 / 171 / 206 / 241.
    - Dotted leader between each label and its value, at baseline − 6.
  - Page text (viewBox 1629×1843):
    - Headings: icon + Space Mono 59u at x 338, baselines 584 / 865 / 1145.
    - Statements: Caveat 600 112u at x 245, baselines 724 / 1005 / 1286.
  - Ink `#23315e`, soft ink `#5d6684`.
  - Always `text-rendering: geometricPrecision`.
- **Dark mode:** same files with `filter: brightness(.93)` plus the drop shadow from LAYOUT-v3.
