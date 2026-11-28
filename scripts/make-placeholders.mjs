// Generates fake pages, a cover, a back cover and blank paper so every phase can be built before
// the real scans exist. Writes to content/placeholders/ (gitignored), never to content/raw/.
// process-images.mjs prefers a real scan in content/raw/ over a placeholder with the same name.
import { mkdir, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'content', 'placeholders');

const ASPECT = 0.707; // keep in sync with aspectRatio in content/vol-01.ts
const H = 1414;
const W = Math.round(H * ASPECT);

const PAPER = '#f3eee3';
const SKY = '#8fb8de';

// name, kind ('single' | 'full-bleed'), accent colour
const PAGES = [
  ['ph-01-hands', 'single', '#3b3b46'],
  ['ph-02-window', 'single', '#5a6b8c'],
  ['ph-03-rooftops', 'full-bleed', '#2f4858'],
  ['ph-04-cat', 'single', '#7a5c3e'],
  ['ph-05-teacup', 'single', '#a0522d'],
  ['ph-06-market', 'full-bleed', '#6b4e71'],
  ['ph-07-shoes', 'single', '#3d5a40'],
  ['ph-08-plant', 'single', '#4f7942'],
  ['ph-09-skyline', 'full-bleed', '#34495e'],
  ['ph-10-self', 'single', '#8b4049'],
  ['ph-11-bus', 'single', '#c17f24'],
  ['ph-12-moon', 'single', '#22304a'],
];

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

/** Seeded random so placeholders are identical on every machine. */
function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function grain(w, h, rand, count = 260) {
  let dots = '';
  for (let i = 0; i < count; i++) {
    const x = (rand() * w).toFixed(1);
    const y = (rand() * h).toFixed(1);
    dots += `<circle cx="${x}" cy="${y}" r="${(rand() * 1.6 + 0.4).toFixed(2)}" fill="#000" opacity="${(rand() * 0.05).toFixed(3)}"/>`;
  }
  return dots;
}

function paperSvg(w, h, seed) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <rect width="100%" height="100%" fill="${PAPER}"/>${grain(w, h, rng(seed))}</svg>`;
}

function pageSvg(name, kind, accent, seed) {
  const w = kind === 'full-bleed' ? W * 2 : W;
  const rand = rng(seed);
  let shapes = '';
  for (let i = 0; i < 9; i++) {
    const cx = (0.15 + rand() * 0.7) * w;
    const cy = (0.15 + rand() * 0.6) * H;
    const r = 40 + rand() * 160;
    shapes += `<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${r.toFixed(0)}" fill="none" stroke="${accent}" stroke-width="${(2 + rand() * 5).toFixed(1)}" opacity="${(0.35 + rand() * 0.5).toFixed(2)}"/>`;
  }
  for (let i = 0; i < 14; i++) {
    const x1 = rand() * w;
    const y1 = rand() * H;
    shapes += `<path d="M${x1.toFixed(0)} ${y1.toFixed(0)} q ${(rand() * 300 - 150).toFixed(0)} ${(rand() * 300 - 150).toFixed(0)} ${(rand() * 400 - 200).toFixed(0)} ${(rand() * 200 - 100).toFixed(0)}" fill="none" stroke="${accent}" stroke-width="2" opacity="0.5"/>`;
  }
  const label = name.replace(/^ph-\d+-/, '');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${H}">
    <rect width="100%" height="100%" fill="${PAPER}"/>${grain(w, H, rand)}${shapes}
    <text x="${w / 2}" y="${H - 90}" font-family="Georgia, serif" font-style="italic" font-size="56" fill="${accent}" text-anchor="middle" opacity="0.8">placeholder · ${label}</text>
  </svg>`;
}

function coverSvg(which) {
  const rand = rng(which === 'front' ? 7 : 11);
  const title =
    which === 'front'
      ? `<text x="${W * 0.14}" y="${H * 0.2}" font-family="Georgia, serif" font-style="italic" font-size="84" fill="#1f2a44" opacity="0.85">head in the clouds</text>
         <text x="${W * 0.14}" y="${H * 0.2 + 70}" font-family="Courier New, monospace" font-size="34" fill="#1f2a44" opacity="0.7">vol. 01 · placeholder</text>`
      : '';
  let clouds = '';
  for (let i = 0; i < 6; i++) {
    const cx = rand() * W;
    const cy = H * 0.4 + rand() * H * 0.5;
    clouds += `<ellipse cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" rx="${(80 + rand() * 120).toFixed(0)}" ry="${(30 + rand() * 40).toFixed(0)}" fill="#fff" opacity="0.35"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <rect width="100%" height="100%" fill="${SKY}"/>${grain(W, H, rand, 500)}${clouds}${title}</svg>`;
}

async function write(name, svg) {
  const file = path.join(outDir, `${name}.png`);
  if (await exists(file)) return false;
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(file);
  return true;
}

await mkdir(outDir, { recursive: true });
let made = 0;
if (await write('cover', coverSvg('front'))) made++;
if (await write('back-cover', coverSvg('back'))) made++;
if (await write('paper-blank', paperSvg(W, H, 3))) made++;
for (const [i, [name, kind, accent]] of PAGES.entries()) {
  if (await write(name, pageSvg(name, kind, accent, 100 + i))) made++;
}
console.log(
  `placeholders: ${made} created, ${PAGES.length + 3 - made} already there (content/placeholders/)`,
);
