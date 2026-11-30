import { expect, test, type Page } from '@playwright/test';
import { PHONE_LACE_W } from '../../src/hooks/bookSize';

const near = (a: number | undefined, b: number, tol = 2) =>
  expect(Math.abs((a ?? NaN) - b)).toBeLessThan(tol);

// Single-page mode (PLAN.md 10): phones and anything under 1000px wide.
test.beforeEach(({ isMobile }) => {
  test.skip(!isMobile, 'single-page mode is the phone layout');
});

const book = (page: Page) => page.getByRole('region', { name: /head in the clouds/ });
const view = async (page: Page) => Number(await book(page).getAttribute('data-view'));
const spread = async (page: Page) => Number(await book(page).getAttribute('data-spread'));

async function settled(page: Page) {
  await expect(book(page)).not.toHaveAttribute('data-flipping', { timeout: 10_000 });
}

async function swipe(page: Page, from: number, to: number, opts: { steps?: number; dy?: number } = {}) {
  const box = await book(page).boundingBox();
  if (!box) throw new Error('no book');
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width * from, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * to, y + (opts.dy ?? 0), { steps: opts.steps ?? 12 });
  await page.waitForTimeout(150); // let the pointer rest so release speed is ~0
  await page.mouse.up();
  await settled(page);
}

test('shows one page at a time, hinged on its left edge', async ({ page }) => {
  await page.goto('./#/p/1');
  await settled(page);
  await expect(book(page)).toHaveAttribute('data-mode', 'single');
  const box = await book(page).boundingBox();
  const vw = page.viewportSize()?.width ?? 0;
  // The page, its blue frame and the lace fill the width, 12px from each edge (bookSize → PHONE_LACE_W).
  const lace = await page.getByTestId('lace').boundingBox();
  near(lace?.x, 12);
  near((lace?.x ?? 0) + (lace?.width ?? 0), vw - 12);
  near(box?.width, (vw - 24) / PHONE_LACE_W);
  // the lace is centred on the page
  near((lace?.x ?? 0) + (lace?.width ?? 0) / 2, (box?.x ?? 0) + (box?.width ?? 0) / 2);
  await expect(book(page).locator('[data-face]:not([aria-hidden])')).toHaveCount(1);
});

test('swipe left turns forward, swipe right turns back, a short swipe springs back', async ({ page }) => {
  await page.goto('./#/p/1');
  await settled(page);
  const start = await view(page);

  await swipe(page, 0.85, 0.2);
  expect(await view(page)).toBe(start + 1);

  await swipe(page, 0.15, 0.85);
  expect(await view(page)).toBe(start);

  await swipe(page, 0.85, 0.7); // under halfway, slow
  expect(await view(page)).toBe(start);
});

test('a mostly vertical swipe scrolls instead of turning', async ({ page }) => {
  await page.goto('./#/p/1');
  await settled(page);
  const start = await view(page);
  await swipe(page, 0.6, 0.5, { dy: 200 });
  expect(await view(page)).toBe(start);
});

test('tapping the right half goes forward, the left half back', async ({ page }) => {
  await page.goto('./#/p/2');
  await settled(page);
  const start = await view(page);
  const box = await book(page).boundingBox();
  if (!box) throw new Error('no book');
  await page.mouse.click(box.x + box.width * 0.8, box.y + box.height / 2);
  await expect(book(page)).toHaveAttribute('data-view', String(start + 1));
  await settled(page);
  await page.mouse.click(box.x + box.width * 0.2, box.y + box.height / 2);
  await expect(book(page)).toHaveAttribute('data-view', String(start));
});

test('every spread starts on a page with something on it, and full-bleed shows whole', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('./#/p/1');
  await settled(page);
  let lastSpread = -1;
  const next = page.getByRole('button', { name: 'Next page' });
  while (await next.isEnabled()) {
    const s = await spread(page);
    const face = book(page).locator('[data-face]:not([aria-hidden])').first();
    if (s !== lastSpread) await expect(face).not.toHaveAttribute('data-face', 'blank');
    if ((await face.getAttribute('data-face')) === 'wide') {
      await expect(face.locator('img')).toBeVisible();
    }
    lastSpread = s;
    const v = await view(page);
    await next.click();
    await expect(book(page)).toHaveAttribute('data-view', String(v + 1));
    await settled(page);
  }
  await expect(book(page)).toHaveAttribute('data-kind', 'closed-back');
});

test('the URL, pill and timeline keep counting spreads', async ({ page }) => {
  await page.goto('./#/p/5');
  await settled(page);
  expect(await spread(page)).toBe(5);
  await expect(page.getByTestId('page-pill')).toHaveText(/page 5 of/);
  await expect(
    page.getByRole('list', { name: 'Spreads' }).getByRole('button', { name: /^Spread 5/ }),
  ).toHaveAttribute('aria-current', 'page');
  // Walk forward until the spread changes: the hash follows the spread, not the page.
  while ((await spread(page)) === 5) {
    await page.getByRole('button', { name: 'Next page' }).click();
    await settled(page);
  }
  expect(await page.evaluate(() => window.location.hash)).toBe(`#/p/${await spread(page)}`);
});

test('no wrong page appears while tapping through fast', async ({ page }) => {
  await page.goto('./#/p/2');
  await settled(page);
  await page.evaluate(() => {
    const style = document.createElement('style');
    style.textContent = '[data-testid^="hit-"] { pointer-events: none !important; }';
    document.head.append(style);
    const w = window as unknown as { __wrong: string[]; __stop: boolean };
    w.__wrong = [];
    w.__stop = false;
    const el = document.querySelector<HTMLElement>('section[aria-roledescription="book"]');
    if (!el) return;
    const tick = () => {
      if (w.__stop) return;
      const r = el.getBoundingClientRect();
      const v = Number(el.dataset.view);
      const live = el.querySelector<HTMLElement>('[data-live]')?.dataset.leaf;
      const hit = document
        .elementFromPoint(r.left + r.width * 0.7, r.top + r.height / 2)
        ?.closest<HTMLElement>('[data-leaf]');
      const leaf = hit ? Number(hit.dataset.leaf) : null;
      // On top: the page at this view, the one a forward turn reveals, or the one moving.
      if (leaf !== null && leaf !== v && leaf !== v + 1 && String(leaf) !== live)
        w.__wrong.push(`${leaf} @${v}`);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  const next = page.getByRole('button', { name: 'Next page' });
  const prev = page.getByRole('button', { name: 'Previous page' });
  for (let i = 0; i < 6; i++) {
    await next.click();
    await page.waitForTimeout(80);
  }
  await settled(page);
  for (let i = 0; i < 6; i++) {
    await prev.click();
    await page.waitForTimeout(80);
  }
  await settled(page);
  const wrong = await page.evaluate(() => {
    const w = window as unknown as { __wrong: string[]; __stop: boolean };
    w.__stop = true;
    return w.__wrong;
  });
  expect(wrong).toEqual([]);
});

test('the card shows the notes and turns over to the label', async ({ page }) => {
  await page.goto('./#/p/1');
  await settled(page);
  const card = page.getByTestId('mobile-card');
  await expect(card.locator('[data-note]').first()).toBeVisible();
  const turn = card.getByRole('button', { name: /see the label/ });
  await turn.click();
  await expect(card.getByRole('button', { name: /see the notes/ })).toBeVisible();
  // The label side is the one exposed to assistive tech now.
  await expect(card.locator('[aria-hidden="true"] [data-note]').first()).toBeAttached();
});

test('the band comes off with a touch drag', async ({ page }) => {
  await page.goto('./');
  const band = page.getByRole('button', { name: 'Remove elastic band' });
  const b = await band.boundingBox();
  if (!b) throw new Error('no band');
  const c = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  await page.mouse.move(c.x, c.y);
  await page.mouse.down();
  await page.mouse.move(c.x + 160, c.y, { steps: 16 });
  await page.mouse.up();
  await expect(book(page)).toHaveAttribute('data-view', '1', { timeout: 10_000 });
});

test('a pinch on the page opens the zoom', async ({ page }) => {
  await page.goto('./#/p/4');
  await settled(page);
  await book(page).evaluate((el) => {
    const r = el.getBoundingClientRect();
    const touch = (id: number, x: number) =>
      new Touch({ identifier: id, target: el, clientX: r.left + x, clientY: r.top + r.height / 2 });
    const touches = [touch(1, r.width * 0.4), touch(2, r.width * 0.6)];
    el.dispatchEvent(new TouchEvent('touchstart', { touches, targetTouches: touches, bubbles: true }));
  });
  await expect(page.getByRole('dialog', { name: 'Zoomed drawing' })).toBeVisible();
});

test('turning the phone sideways (or widening the window) keeps the place', async ({ page }) => {
  await page.goto('./#/p/6');
  await settled(page);
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(book(page)).toHaveAttribute('data-mode', 'spread');
  await expect(book(page)).toHaveAttribute('data-spread', '6');
  await page.setViewportSize({ width: 412, height: 839 });
  await expect(book(page)).toHaveAttribute('data-mode', 'single');
  await expect(book(page)).toHaveAttribute('data-spread', '6');
});

test('the book lies in the lace: blue frame while open, the plain cover and v3 band when closed', async ({
  page,
}) => {
  await page.goto('./');
  await expect(page.getByTestId('lace')).toBeVisible();
  await expect(page.getByTestId('book-frame')).toHaveCSS('opacity', '0');
  await expect(book(page).locator('[data-layers]')).toHaveCount(0);
  await expect(page.getByTestId('elastic-band').locator('path').nth(1)).toHaveAttribute('stroke', '#1f5a52');

  await page.goto('./#/p/2');
  await settled(page);
  await expect(page.getByTestId('lace')).toBeVisible();
  await expect(page.getByTestId('book-frame')).toHaveCSS('opacity', '1');
  // phones keep the smaller images (no -2000)
  await expect
    .poll(() =>
      book(page)
        .locator('[data-face]:not([aria-hidden]) img')
        .evaluateAll((imgs) => imgs.map((i) => (i as HTMLImageElement).currentSrc)),
    )
    .toEqual([expect.stringMatching(/^(?!.*-2000).*\.webp$/)]);
});

test('the card is the desk papers: the lined page, then the label card with its star', async ({ page }) => {
  await page.goto('./#/p/8');
  await settled(page);
  const card = page.getByTestId('mobile-card');
  // The notes are written on the lined page (the same SVG as the desk), three statements.
  await expect(card.locator('[data-note-text]')).toHaveCount(3);
  await expect(card.locator('svg image').first()).toHaveAttribute('href', /notes-page\.svg$/);
  // The dragonfly sits on the lace while the book is open.
  await expect(page.getByTestId('sticker-dragonfly')).toBeVisible();

  await card.getByRole('button', { name: /see the label/ }).click();
  await expect(card.locator('text').filter({ hasText: 'Spider girl' })).toBeAttached();
  await expect(card.getByTestId('sticker-star')).toBeAttached();

  // Closed: no dragonfly; the intro sits on cream paper in pen ink.
  await page.goto('./');
  await expect(page.getByTestId('sticker-dragonfly')).toHaveCount(0);
  await expect(card.locator('p').first()).toHaveCSS('color', 'rgb(35, 49, 94)');
});

test('the controls take the v3 look: frosted 44px buttons, 46px thumbnails, no zoom while closed', async ({
  page,
}) => {
  await page.goto('./');
  const bar = page.getByRole('navigation', { name: 'Book controls' });
  await expect(bar.getByRole('button', { name: 'Zoom into the drawing' })).toHaveCount(0);
  await page.goto('./#/p/8');
  await settled(page);
  const grid = bar.getByRole('button', { name: 'Show all spreads' });
  await expect(grid).toHaveCSS('backdrop-filter', /blur/);
  expect((await grid.boundingBox())?.width).toBeCloseTo(44, 0);
  const thumb = page.getByRole('list', { name: 'Spreads' }).getByRole('button', { name: /^Spread 7/ });
  expect((await thumb.boundingBox())?.height).toBeCloseTo(46, 0);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('nothing floats, the notes are simply there, and the lace and stickers stay', async ({ page }) => {
    await page.goto('./');
    await expect(page.getByTestId('lace')).toBeVisible();
    await expect(page.locator('[data-floating]')).toHaveCount(0);
    await page.goto('./#/p/8');
    await settled(page);
    const card = page.getByTestId('mobile-card');
    await expect(card.locator('[data-note-text]')).toHaveCount(3);
    // no letter-by-letter write-on
    await expect(card.locator('[data-note-text] tspan')).toHaveCount(0);
    await expect(page.getByTestId('sticker-dragonfly')).toBeVisible();
    // the theme knob jumps instead of sliding
    const knob = page.getByTestId('theme-switch').locator('span').first();
    expect(
      Number.parseFloat(await knob.evaluate((el) => getComputedStyle(el).transitionDuration)),
    ).toBeLessThan(0.01);
  });
});
