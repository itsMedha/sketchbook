import { expect, test, type Page } from '@playwright/test';
import { DESK_ZOOM as Z, zoomX as zx, zoomY as zy } from '../../src/hooks/designStage';

// Phase 8 (layout v3): the desktop desk. Phones keep their layout.
test.beforeEach(({ isMobile }) => {
  test.skip(isMobile, 'the v3 desk is desktop only');
});

const theme = (page: Page) => page.evaluate(() => document.documentElement.dataset.theme);
const toggle = (page: Page) => page.getByRole('switch', { name: 'Night mode' });

for (const size of [
  { width: 1440, height: 810, s: 1, left: 0, top: 0 },
  { width: 1920, height: 1080, s: 4 / 3, left: 0, top: 0 },
  { width: 1440, height: 900, s: 1, left: 0, top: 45 },
  { width: 1100, height: 760, s: 1100 / 1440, left: 0, top: (760 - 810 * (1100 / 1440)) / 2 },
]) {
  test(`the 1440×810 stage scales to fit ${size.width}×${size.height}`, async ({ page }) => {
    await page.setViewportSize({ width: size.width, height: size.height });
    await page.goto('./');
    const box = await page.getByTestId('design-stage').boundingBox();
    expect(box?.width).toBeCloseTo(1440 * size.s, 0);
    expect(box?.height).toBeCloseTo(810 * size.s, 0);
    expect(box?.x).toBeCloseTo(size.left, 0);
    expect(box?.y).toBeCloseTo(size.top, 0);
    // The switch sits at its stage position (left 1255, top 24, 88 × 36), scaled.
    const sw = await toggle(page).boundingBox();
    expect(sw?.x).toBeCloseTo(size.left + 1255 * size.s, 0);
    expect(sw?.y).toBeCloseTo(size.top + 24 * size.s, 0);
    expect(sw?.width).toBeCloseTo(88 * size.s, 0);
    // The photo fills the whole viewport, not just the stage.
    const bg = await page.getByTestId('desk').boundingBox();
    expect(bg?.width).toBe(size.width);
    expect(bg?.height).toBe(size.height);
  });
}

test('the switch turns night on and off, by mouse and keyboard, and remembers it', async ({ page }) => {
  await page.goto('./');
  expect(await theme(page)).toBe('light');
  await expect(toggle(page)).toHaveAttribute('aria-checked', 'false');

  await toggle(page).click();
  expect(await theme(page)).toBe('dark');
  await expect(toggle(page)).toHaveAttribute('aria-checked', 'true');

  await toggle(page).focus();
  await page.keyboard.press('Space');
  expect(await theme(page)).toBe('light');
  await page.keyboard.press('Enter');
  expect(await theme(page)).toBe('dark');

  // Remembered across a reload, and set before the app runs (no light flash).
  await page.reload();
  expect(await page.evaluate(() => document.documentElement.getAttribute('data-theme'))).toBe('dark');
  await expect(toggle(page)).toHaveAttribute('aria-checked', 'true');
});

test('the backgrounds crossfade with the theme', async ({ page }) => {
  await page.goto('./');
  const layers = page.getByTestId('desk').locator('[aria-hidden]');
  const opacities = () =>
    layers.evaluateAll((els) => els.slice(0, 2).map((el) => Number(getComputedStyle(el).opacity)));
  await expect.poll(opacities).toEqual([1, 0]);
  await toggle(page).click();
  await expect.poll(opacities).toEqual([0, 1]);
});

test.describe('with the system in dark mode', () => {
  test.use({ colorScheme: 'dark' });

  test('starts dark, but a stored choice wins', async ({ page }) => {
    await page.goto('./');
    expect(await theme(page)).toBe('dark');
    await toggle(page).click(); // choose light explicitly
    await page.reload();
    expect(await theme(page)).toBe('light');
  });
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the knob jumps instead of sliding', async ({ page }) => {
    await page.goto('./');
    const knob = toggle(page).locator('span');
    const duration = await knob.evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration));
    expect(duration).toBeLessThan(0.01);
  });
});

// ---- step 2: book and lace ----

const book = (page: Page) => page.getByRole('region', { name: /head in the clouds/ });
const near = (a: number | undefined, b: number, tol = 1.5) =>
  expect(Math.abs((a ?? NaN) - b)).toBeLessThan(tol);

test.describe('book and lace at 1440×810', () => {
  test.use({ viewport: { width: 1440, height: 810 }, reducedMotion: 'reduce' });

  test('open: the blue-bordered book sits in the wide lace', async ({ page }) => {
    await page.goto('./#/p/8');
    await expect(book(page)).toHaveAttribute('data-spread', '8');
    // Frame: LAYOUT-v3 left 421, top 101, 599 × 459 (the pages start 10.5 inside it), zoomed (DESK_ZOOM).
    const frame = await page.getByTestId('book-frame').boundingBox();
    near(frame?.x, zx(421));
    near(frame?.y, zy(101));
    near(frame?.width, 599 * Z);
    near(frame?.height, 459 * Z);
    await expect(page.getByTestId('book-frame')).toHaveCSS('opacity', '1');
    // Wide lace in, tall lace out.
    const wide = page.getByTestId('lace').locator('img').nth(0);
    const tall = page.getByTestId('lace').locator('img').nth(1);
    await expect(wide).toHaveCSS('opacity', '1');
    await expect(tall).toHaveCSS('opacity', '0');
    const w = await wide.boundingBox();
    near(w?.x, zx(380));
    near(w?.y, zy(60));
    near(w?.width, 680 * Z);
    // The open book uses the -2000 page images.
    // currentSrc is empty until an image starts loading, so poll rather than read it once.
    await expect
      .poll(() =>
        book(page)
          .locator('[data-face]:not([aria-hidden]) img')
          .evaluateAll((imgs) => imgs.map((i) => (i as HTMLImageElement).currentSrc)),
      )
      .toEqual(expect.arrayContaining([expect.stringContaining('-2000.webp')]));
    const srcs = await book(page)
      .locator('[data-face]:not([aria-hidden]) img')
      .evaluateAll((imgs) => imgs.map((i) => (i as HTMLImageElement).currentSrc));
    expect(srcs.every((s) => s === '' || s.includes('-2000.webp'))).toBe(true);
    // No page-edge stacks and no "pull the band" hint on the desk.
    await expect(book(page).locator('[data-layers]')).toHaveCount(0);
    await expect(page.getByTestId('open-hint')).toHaveCount(0);
  });

  test('closed: the plain cover and green band sit in the tall lace', async ({ page }) => {
    await page.goto('./');
    const cover = await book(page).locator('[data-face="cover"]').first().boundingBox();
    // Cover: LAYOUT-v3 left 570, top 101, 300 × 459, zoomed.
    near(cover?.x, zx(570), 2);
    near(cover?.y, zy(101));
    near(cover?.width, 300 * Z);
    near(cover?.height, 459 * Z);
    await expect(page.getByTestId('book-frame')).toHaveCSS('opacity', '0');
    const wide = page.getByTestId('lace').locator('img').nth(0);
    const tall = page.getByTestId('lace').locator('img').nth(1);
    await expect(wide).toHaveCSS('opacity', '0');
    await expect(tall).toHaveCSS('opacity', '1');
    const t = await tall.boundingBox();
    near(t?.x, zx(529.3));
    near(t?.y, zy(60.3));
    near(t?.width, 381.3 * Z);
    // The band: 13 wide, centred at 83% of the cover, wrapping 6 past its top and bottom, in #1f5a52.
    const strip = page.getByTestId('elastic-band').locator('path').nth(1);
    await expect(strip).toHaveAttribute('stroke', '#1f5a52');
    await expect(strip).toHaveAttribute('stroke-width', String(13 * Z));
    // The path's own geometry (getBBox), mapped to the screen: a stroked path's client rect is padded.
    const geo = await strip.evaluate((el) => {
      const path = el as SVGPathElement;
      const b = path.getBBox();
      const m = path.getScreenCTM();
      if (!m) return null;
      return { cx: m.a * (b.x + b.width / 2) + m.e, top: m.d * b.y + m.f, height: m.d * b.height };
    });
    near(geo?.cx, zx(570 + 0.83 * 300), 2);
    near(geo?.top, zy(101 - 6), 2);
    near(geo?.height, (459 + 12) * Z, 2);
  });
});

test('the laces crossfade while the cover turns', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 810 });
  await page.goto('./');
  const wide = page.getByTestId('lace').locator('img').nth(0);
  const tall = page.getByTestId('lace').locator('img').nth(1);
  await page.getByRole('button', { name: 'Remove elastic band' }).focus();
  // Start watching every frame before the turn begins, so a slow machine can't make us miss the middle:
  // at some point both laces are partly visible (a crossfade, not a swap).
  const watch = page.evaluate(
    () =>
      new Promise<boolean>((resolve) => {
        const imgs = [...document.querySelectorAll('[data-testid="lace"] img')];
        const start = performance.now();
        const tick = () => {
          const [w = 0, t = 0] = imgs.map((el) => Number(getComputedStyle(el).opacity));
          if (w > 0.1 && w < 0.9 && t > 0.1 && t < 0.9) return resolve(true);
          if (performance.now() - start > 4000) return resolve(false);
          requestAnimationFrame(tick);
        };
        tick();
      }),
  );
  await page.keyboard.press('Enter');
  await expect(book(page)).toHaveAttribute('data-flipping', 'click', { timeout: 3000 });
  expect(await watch).toBe(true);
  await expect(book(page)).toHaveAttribute('data-spread', '1', { timeout: 5000 });
  await expect(wide).toHaveCSS('opacity', '1');
  await expect(tall).toHaveCSS('opacity', '0');
});

test('the closed book and its lace float and tilt as one', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 810 });
  await page.goto('./');
  const wrapper = page.locator('[data-floating]');
  await expect(wrapper).toHaveCount(1);
  // Both the lace and the book live inside the one floating wrapper.
  await expect(wrapper.getByTestId('lace')).toHaveCount(1);
  await expect(wrapper.getByRole('region', { name: /head in the clouds/ })).toHaveCount(1);
});

// ---- step 3: the paper notes ----

test.describe('paper notes at 1440×810', () => {
  test.use({ viewport: { width: 1440, height: 810 }, reducedMotion: 'reduce' });

  test('open: card, lined page, star and dragonfly sit where the design puts them', async ({ page }) => {
    await page.goto('./#/p/8');
    await expect(book(page)).toHaveAttribute('data-spread', '8');
    const card = await page.getByTestId('label-card').boundingBox();
    // LAYOUT-v3 positions, card and page moved 14 in, then zoomed.
    near(card?.x, zx(100));
    near(card?.y, zy(312));
    near(card?.width, 229 * Z);
    const notes = await page.getByTestId('notes-page').boundingBox();
    near(notes?.x, zx(1094.2));
    near(notes?.y, zy(247.6));
    near(notes?.width, 247.5 * Z);
    const star = await page.getByTestId('sticker-star').boundingBox();
    near(star?.x, zx(92));
    near(star?.y, zy(282));
    near(star?.width, 84 * Z);
    await expect(page.getByTestId('sticker-dragonfly')).toBeVisible();

    // The label: title + one row per field that exists, with a dotted leader between label and value.
    const label = page.getByTestId('label-card');
    await expect(label.locator('text').first()).toHaveText('Spider girl');
    await expect(label.locator('[data-row]')).toHaveCount(1);
    const lead = label.locator('[data-row] line');
    expect(Number(await lead.getAttribute('x2'))).toBeGreaterThan(Number(await lead.getAttribute('x1')));

    // The notes: headings on lines 608 / 889 / 1169 and statements on 748 / 1029 / 1310, 24 above each.
    const texts = page.getByTestId('notes-page').locator('[data-note-text]');
    await expect(texts).toHaveCount(3);
    expect(await texts.evaluateAll((ts) => ts.map((t) => t.getAttribute('y')))).toEqual([
      '724',
      '1005',
      '1286',
    ]);
    // Crisp, exact text sizes (without this Chrome drifts the text off the ruled lines).
    await expect(texts.first()).toHaveCSS('text-rendering', 'geometricprecision');
    await expect(texts.first()).toHaveCSS('font-weight', '600');
    await expect(texts.first()).toHaveCSS('font-family', /Caveat/);
  });

  test('closed: nothing but the book in its lace', async ({ page }) => {
    await page.goto('./');
    await expect(page.getByTestId('label-card')).toHaveCount(0);
    await expect(page.getByTestId('notes-page')).toHaveCount(0);
    await expect(page.getByTestId('sticker-star')).toHaveCount(0);
    await expect(page.getByTestId('sticker-dragonfly')).toHaveCount(0);
    await expect(page.getByText('small blue sketchbook')).toHaveCount(0);
  });

  test('full-bleed spreads dim both notes until hovered', async ({ page }) => {
    await page.goto('./#/p/4');
    await expect(book(page)).toHaveAttribute('data-spread', '4');
    const paper = page.getByTestId('notes-page').locator('[data-dim]');
    await expect(paper).toHaveCSS('opacity', '0.35');
    await paper.hover();
    await expect(paper).toHaveCSS('opacity', '1');
  });
});

test('closing: the notes and stickers leave first, before the cover shuts', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 810 });
  await page.goto('./#/p/1');
  await expect(page.getByTestId('sticker-dragonfly')).toBeVisible({ timeout: 5000 });
  // ‹ on the first spread closes the book.
  await page.getByRole('button', { name: 'Previous page' }).click();
  // Gone while the cover is still turning.
  await expect(page.getByTestId('sticker-dragonfly')).toHaveCount(0, { timeout: 900 });
  await expect(page.getByTestId('notes-page')).toHaveCount(0, { timeout: 900 });
  await expect(book(page)).toHaveAttribute('data-flipping', 'click');
});

// ---- step 4: pill and bottom bar ----

test.describe('pill and bottom bar at 1440×810', () => {
  test.use({ viewport: { width: 1440, height: 810 }, reducedMotion: 'reduce' });

  test('open: pill top right counting 16, thumbnails at 661, toolbar at 729', async ({ page }) => {
    await page.goto('./#/p/8');
    await expect(book(page)).toHaveAttribute('data-spread', '8');

    // Pill: top 24, right edge 197 from the right, 36 tall, frosted.
    const pill = page.getByTestId('page-pill');
    await expect(pill).toHaveText('page 8 of 16');
    const p = await pill.boundingBox();
    near((p?.x ?? 0) + (p?.width ?? 0), 1440 - 197);
    near(p?.y, 24);
    near(p?.height, 36);
    await expect(pill).toHaveCSS('backdrop-filter', /blur/);

    // No visible title: it's a visually hidden h1.
    const h1 = page.getByRole('heading', { level: 1, name: /head in the clouds/ });
    await expect(h1).toHaveCount(1);
    expect((await h1.boundingBox())?.width ?? 0).toBeLessThanOrEqual(1);

    // Toolbar: 44px frosted round buttons at top 729 (lower than v3, under the larger book), centred; zoom is there while open.
    const bar = page.getByRole('navigation', { name: 'Book controls' });
    const prev = await bar.getByRole('button', { name: 'Previous page' }).boundingBox();
    near(prev?.width, 44);
    near(prev?.y, 729);
    const b = await bar.boundingBox();
    near((b?.x ?? 0) + (b?.width ?? 0) / 2, 720, 2);
    await expect(bar.getByRole('button', { name: 'Zoom into the drawing' })).toBeVisible();
    await expect(bar.getByRole('button', { name: 'Show all spreads' })).toHaveCSS('backdrop-filter', /blur/);

    // Thumbnails: 46 tall from the -400 images; the current one raised 6 above the rest.
    const strip = page.getByRole('list', { name: 'Spreads' });
    const current = strip.locator('[aria-current="page"]');
    await expect(current).toHaveAttribute('data-view', '8');
    const other = strip.getByRole('button', { name: /^Spread 7/ });
    const [c, o] = await Promise.all([current.boundingBox(), other.boundingBox()]);
    near(o?.height, 46);
    near((o?.y ?? 0) - (c?.y ?? 0), 6);
    expect(await other.locator('img').getAttribute('src')).toMatch(/-400\.webp$/);
  });

  test('closed: cover in the pill, ‹ disabled, zoom hidden, no thumbnail raised', async ({ page }) => {
    await page.goto('./');
    await expect(page.getByTestId('page-pill')).toHaveText('cover');
    const bar = page.getByRole('navigation', { name: 'Book controls' });
    const prev = bar.getByRole('button', { name: 'Previous page' });
    await expect(prev).toBeDisabled();
    await expect(prev).toHaveCSS('opacity', '0.45');
    await expect(bar.getByRole('button', { name: 'Zoom into the drawing' })).toHaveCount(0);
    await expect(page.getByRole('list', { name: 'Spreads' }).locator('[aria-current]')).toHaveCount(0);
  });

  test('the inside-back view reads "inside back"', async ({ page }) => {
    await page.goto('./#/p/17');
    await expect(page.getByTestId('page-pill')).toHaveText('inside back');
  });
});

// ---- step 5: checks ----

test.describe('night mode accessibility', () => {
  test.use({ colorScheme: 'dark' });

  for (const url of ['./', './#/p/8']) {
    test(`no serious axe issues at night: ${url}`, async ({ page }) => {
      const { default: AxeBuilder } = await import('@axe-core/playwright');
      await page.goto(url);
      expect(await theme(page)).toBe('dark');
      await page.waitForTimeout(2500);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(
        violations
          .filter((v) => v.impact === 'serious' || v.impact === 'critical')
          .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
      ).toEqual([]);
    });
  }
});

test('the band, the switch and the thumbnails are all reachable with Tab', async ({ page }) => {
  await page.goto('./');
  const seen = new Set<string>();
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab');
    const label = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      return el?.getAttribute('aria-label') ?? el?.getAttribute('role') ?? el?.tagName ?? '';
    });
    seen.add(label);
  }
  expect(seen).toContain('Remove elastic band');
  expect(seen).toContain('Night mode');
  expect([...seen].some((l) => /^Spread 1\b/.test(l))).toBe(true);
  expect(seen).toContain('Open the book');
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('opening swaps the laces at once, crossfades the pages and keeps the notes still', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 810 });
    await page.goto('./');
    await page.getByRole('button', { name: 'Remove elastic band' }).focus();
    await page.keyboard.press('Enter');
    await expect(book(page)).toHaveAttribute('data-spread', '1', { timeout: 3000 });
    // No lace crossfade timing: the transition is switched off.
    const lace = page.getByTestId('lace').locator('img').first();
    expect(await lace.evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration))).toBeLessThan(
      0.01,
    );
    // No page rotates; the notes appear without a letter-by-letter write-on.
    await expect(book(page).locator('[data-live]')).toHaveCount(0);
    const text = page.getByTestId('notes-page').locator('[data-note-text]').first();
    await expect(text).toBeVisible();
    expect(await text.locator('tspan').count()).toBe(0);
    // The closed book doesn't float.
    await page.goto('./');
    await expect(page.locator('[data-floating]')).toHaveCount(0);
  });
});
