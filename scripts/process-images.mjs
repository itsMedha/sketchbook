// content/raw/*.png (+ content/placeholders/*.png) → public/pages/*.webp + src/generated/images.json
// A real scan in content/raw/ always wins over a placeholder with the same name.
// Source files are only ever read, never modified.
import { mkdir, readdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCES = [path.join(root, 'content', 'raw'), path.join(root, 'content', 'placeholders')];
const OUT_DIR = path.join(root, 'public', 'pages');
const JSON_OUT = path.join(root, 'src', 'generated', 'images.json');

const SIZES = [400, 1000, 2000]; // single-page widths; full-bleed images get twice these
const THUMB_W = 160; // single-page thumb width; full-bleed thumbs get twice this
const QUALITY = 82;
const TOLERANCE = 0.02;

const { default: book } = await import(pathToFileURL(path.join(root, 'content', 'vol-01.ts')).href);
const fullBleed = new Set(book.spreads.filter((s) => s.layout === 'full-bleed').map((s) => s.image.src));

async function listPngs(dir) {
  try {
    return (await readdir(dir)).filter((f) => f.toLowerCase().endsWith('.png'));
  } catch {
    return [];
  }
}

async function mtime(file) {
  try {
    return (await stat(file)).mtimeMs;
  } catch {
    return 0;
  }
}

function hex({ r, g, b }) {
  return '#' + [r, g, b].map((c) => Math.round(c).toString(16).padStart(2, '0')).join('');
}

// name → absolute source path; earlier sources (raw) win
const files = new Map();
for (const dir of SOURCES) {
  for (const f of await listPngs(dir)) {
    const name = f.replace(/\.png$/i, '');
    if (!files.has(name)) files.set(name, path.join(dir, f));
  }
}

await mkdir(OUT_DIR, { recursive: true });
await mkdir(path.dirname(JSON_OUT), { recursive: true });

const manifest = {};
const warnings = [];
let processed = 0;

for (const [name, src] of [...files].sort(([a], [b]) => a.localeCompare(b))) {
  const image = sharp(src);
  const { width: w, height: h } = await image.metadata();
  const { dominant } = await image.stats();
  const wide = fullBleed.has(name);
  const factor = wide ? 2 : 1;

  const expected = book.aspectRatio * factor;
  const actual = w / h;
  if (Math.abs(actual - expected) / expected > TOLERANCE) {
    warnings.push(
      `${name}: aspect ${actual.toFixed(3)} is more than 2% off ${expected.toFixed(3)}${wide ? ' (full-bleed)' : ''}`,
    );
  }

  const srcMtime = await mtime(src);
  const srcset = [];
  const outputs = [
    ...SIZES.map((size) => ({ suffix: String(size), width: size * factor })),
    { suffix: 'thumb', width: THUMB_W * factor },
  ];
  let thumb = '';
  for (const { suffix, width } of outputs) {
    const file = `${name}-${suffix}.webp`;
    const out = path.join(OUT_DIR, file);
    const target = Math.min(width, w); // never upscale
    if ((await mtime(out)) < srcMtime) {
      await sharp(src).resize({ width: target }).webp({ quality: QUALITY }).toFile(out);
      processed++;
    }
    if (suffix === 'thumb') thumb = `pages/${file}`;
    else if (!srcset.some((e) => e.width === target)) srcset.push({ src: `pages/${file}`, width: target });
  }

  manifest[name] = { w, h, dominant: hex(dominant), thumb, srcset };
}

// Every image the content file references must exist.
const referenced = new Set([book.cover.front, book.cover.back, book.paper]);
for (const s of book.spreads) {
  if (s.image) referenced.add(s.image.src);
  for (const side of [s.left, s.right]) if (side?.kind === 'art') referenced.add(side.src);
}
const missing = [...referenced].filter((name) => !manifest[name]);

await writeFile(JSON_OUT, JSON.stringify(manifest, null, 2) + '\n');

for (const w of warnings) console.warn(`⚠ ${w}`);
console.log(
  `images: ${files.size} sources, ${processed} files written → public/pages/, src/generated/images.json`,
);
if (missing.length) {
  console.error(`✖ missing images referenced in content/vol-01.ts: ${missing.join(', ')}`);
  process.exit(1);
}
