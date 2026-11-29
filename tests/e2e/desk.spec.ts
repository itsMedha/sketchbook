import { expect, test, type Page } from '@playwright/test';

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
