import { expect, test, type Page } from '@playwright/test';

const book = (page: Page) => page.getByRole('region', { name: /head in the clouds/ });
const tool = (page: Page, name: string | RegExp) =>
  page.getByRole('navigation', { name: 'Book controls' }).getByRole('button', { name });

async function settle(page: Page, view: number) {
  await expect(book(page)).toHaveAttribute('data-view', String(view), { timeout: 10_000 });
  await expect(book(page)).not.toHaveAttribute('data-flipping', { timeout: 10_000 });
}

const hash = (page: Page) => page.evaluate(() => window.location.hash);

test('a deep link opens straight on that spread, band off, no intro', async ({ page }) => {
  await page.goto('./#/p/5');
  await settle(page, 5);
  await expect(page.getByRole('button', { name: 'Remove elastic band' })).toHaveCount(0);
  await expect(page.getByTestId('page-pill')).toHaveText(/page 5 of/);
  await expect(page.getByTestId('stage')).toHaveAttribute('data-deep-link');
  expect(await hash(page)).toBe('#/p/5');

  await page.goto('./#/end');
  await settle(page, Number(await book(page).getAttribute('data-view')));
  await expect(book(page)).toHaveAttribute('data-kind', 'closed-back');
});

test('flips replace the URL; timeline jumps push it, so Back and Forward behave', async ({ page }) => {
  await page.goto('./#/p/2');
  await settle(page, 2);

  // Timeline: a navigation (pushes).
  await page
    .getByRole('list', { name: 'Spreads' })
    .getByRole('button', { name: /^Spread 6/ })
    .click();
  await settle(page, 6);
  expect(await hash(page)).toBe('#/p/6');

  // A flip: replaces, so it doesn't add a Back step.
  await page.keyboard.press('ArrowRight');
  await settle(page, 7);
  expect(await hash(page)).toBe('#/p/7');

  await page.goBack();
  await settle(page, 2);
  expect(await hash(page)).toBe('#/p/2');

  await page.goForward();
  await settle(page, 7);
});

test('typing a spread into the URL on the closed cover takes the band off and goes there', async ({
  page,
}) => {
  await page.goto('./');
  await expect(page.getByRole('button', { name: 'Remove elastic band' })).toBeVisible();
  await page.evaluate(() => {
    window.location.hash = '#/p/4';
  });
  await settle(page, 4);
  await expect(page.getByRole('button', { name: 'Remove elastic band' })).toHaveCount(0);
});

test('‹ on the first page closes the book and the URL follows', async ({ page }) => {
  // v3 (desktop and phones): no visible title, so ‹ on spread 1 is how you close the book.
  await page.goto('./#/p/1');
  await settle(page, 1);
  await tool(page, 'Previous page').click();
  await settle(page, 0);
  // A flip, so it replaces the URL like any other turn.
  expect(await hash(page)).toBe('#/');
});

test('the grid is fully keyboard-usable and jumps without a flip sequence', async ({ page }) => {
  await page.goto('./#/p/2');
  await settle(page, 2);
  await page.keyboard.press('g');
  const grid = page.getByRole('dialog', { name: 'All spreads' });
  await expect(grid).toBeVisible();
  // Focus starts on the current spread.
  await expect(grid.getByRole('button', { name: /^Spread 2/ })).toBeFocused();

  // Tab twice → spread 4; Enter jumps there at once.
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(grid.getByRole('button', { name: /^Spread 4/ })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(grid).toHaveCount(0);
  await expect(book(page)).toHaveAttribute('data-view', '4');
  await expect(book(page)).not.toHaveAttribute('data-flipping');
  expect(await hash(page)).toBe('#/p/4');
  await expect(tool(page, 'Show all spreads')).toBeFocused();

  // Esc closes without moving; focus still returns to the toolbar.
  await page.keyboard.press('g');
  await expect(grid).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(grid).toHaveCount(0);
  await expect(book(page)).toHaveAttribute('data-view', '4');
  await expect(tool(page, 'Show all spreads')).toBeFocused();

  // Focus stays trapped inside while open.
  await page.keyboard.press('g');
  for (let i = 0; i < 20; i++) await page.keyboard.press('Tab');
  expect(await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'))).toBe(true);

  // Back undoes the grid jump.
  await page.keyboard.press('Escape');
  await page.goBack();
  await settle(page, 2);
});

test('the lightbox is fully keyboard-usable', async ({ page }) => {
  await page.goto('./#/p/1');
  await settle(page, 1);
  await page.keyboard.press('z');
  const box = page.getByRole('dialog', { name: 'Zoomed drawing' });
  await expect(box).toBeVisible();
  await expect(box.getByRole('button', { name: 'Close zoom' })).toBeFocused();
  const art = page.getByTestId('lightbox-art');
  // Spread 1 is drawn sideways: the zoom shows it upright (a portrait box, the image turned 90°).
  await expect(art.locator('img')).toHaveAttribute('alt', /cat/);
  await expect(art.locator('img')).toHaveAttribute('data-rotate', '90');
  const upright = await art.boundingBox();
  expect((upright?.width ?? 0) / (upright?.height ?? 1)).toBeCloseTo(1 / 0.66, 1);

  const scale = () => art.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a);
  await page.keyboard.press('+');
  await expect.poll(scale).toBeGreaterThan(1.3);
  await page.keyboard.press('0');
  await expect.poll(scale).toBeCloseTo(1, 1);

  // The arrows pan the zoomed art rather than flipping the book.
  await page.keyboard.press('+');
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(400);
  await expect(book(page)).toHaveAttribute('data-view', '1');

  await page.keyboard.press('Escape');
  await expect(box).toHaveCount(0);
  await expect(tool(page, 'Zoom into the drawing')).toBeFocused();
});

test('the lightbox zooms with double-click and the wheel, and shows full-bleed art whole', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'mouse gestures');
  await page.goto('./#/p/4'); // spread 4 (the otter) is full-bleed
  await settle(page, 4);
  await tool(page, 'Zoom into the drawing').click();
  const art = page.getByTestId('lightbox-art');
  await expect(art.locator('img')).toHaveCount(1);
  const size = await art.boundingBox();
  expect((size?.width ?? 0) / (size?.height ?? 1)).toBeCloseTo(2 * 0.66, 1);

  const scale = () => art.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a);
  const vp = page.viewportSize() ?? { width: 1440, height: 900 };
  await page.mouse.dblclick(vp.width / 2, vp.height / 2);
  await expect.poll(scale).toBeCloseTo(2.5, 1);
  await page.mouse.dblclick(vp.width / 2, vp.height / 2);
  await expect.poll(scale).toBeCloseTo(1, 1);
  await page.mouse.move(vp.width / 2, vp.height / 2);
  await page.mouse.wheel(0, -400);
  await expect.poll(scale).toBeGreaterThan(1.5);
});

test('M toggles sound and the setting survives a reload', async ({ page }) => {
  await page.goto('./#/p/1');
  await settle(page, 1);
  const sound = tool(page, 'Paper sounds');
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await page.keyboard.press('m');
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(tool(page, 'Paper sounds')).toHaveAttribute('aria-pressed', 'true');
});

test('share copies the link when there is no share sheet', async ({ page, context, isMobile }) => {
  test.skip(isMobile, 'mobile emulation has a share sheet');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('./#/p/6');
  await settle(page, 6);
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
  });
  await tool(page, 'Share this page').click();
  await expect(page.getByText('link copied')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('#/p/6');
});

for (const size of [
  { width: 1100, height: 760 },
  { width: 1440, height: 900 },
]) {
  test(`everything fits on a ${size.width}×${size.height} screen`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop layout');
    await page.setViewportSize(size);
    await page.goto('./#/p/1');
    await settle(page, 1);
    const bar = await page.getByRole('navigation', { name: 'Book controls' }).boundingBox();
    expect((bar?.y ?? 0) + (bar?.height ?? 0)).toBeLessThanOrEqual(size.height);
    const strip = await page.getByRole('list', { name: 'Spreads' }).boundingBox();
    expect(strip?.y ?? 0).toBeGreaterThan(0);
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(size.height);
  });
}

test('nothing makes the page scroll sideways on a phone', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone layout');
  for (const [width, url] of [
    [360, './'],
    [360, './#/p/8'],
    [412, './#/p/4'],
    [430, './#/p/8'],
  ] as const) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(url);
    await page.waitForTimeout(600);
    const widths = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    expect(widths.scroll).toBeLessThanOrEqual(widths.client);
  }
});
