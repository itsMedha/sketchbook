import { expect, test, type Page } from '@playwright/test';

const book = (page: Page) => page.getByRole('region', { name: /head in the clouds/ });
const band = (page: Page) => page.getByRole('button', { name: 'Remove elastic band' });

async function settle(page: Page, view: number) {
  await expect(book(page)).toHaveAttribute('data-view', String(view), { timeout: 10_000 });
  await expect(book(page)).not.toHaveAttribute('data-flipping', { timeout: 10_000 });
}

/** Centre of the visible band strip (the button itself is a wider SVG canvas). */
async function bandCentre(page: Page) {
  const box = await band(page).boundingBox();
  if (!box) throw new Error('band not visible');
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

test('the full journey: band → open → flip to the end → back cover → flip back → front cover', async ({
  page,
  isMobile,
}) => {
  test.setTimeout(120_000);
  await page.goto('./');
  await expect(book(page)).toHaveAttribute('data-kind', 'closed-front');
  await expect(band(page)).toBeVisible();

  // Keyboard: focus the band and press Enter.
  await band(page).focus();
  await page.keyboard.press('Enter');
  await settle(page, 1);
  await expect(band(page)).toHaveCount(0);

  // Flip to the back cover.
  let view = 1;
  while (await page.getByRole('button', { name: 'Next page' }).isEnabled()) {
    await page.keyboard.press('ArrowRight');
    await settle(page, ++view);
  }
  await expect(book(page)).toHaveAttribute('data-kind', 'closed-back');
  await expect(page.getByTestId('page-pill')).toHaveText('back cover');
  // Desktop v3: the back cover shows only the book (the outro is hidden for now). Phones: the outro card.
  if (isMobile) await expect(page.getByTestId('mobile-card')).toHaveText(/thanks for flipping/);
  else await expect(page.getByText(/thanks for flipping/)).toHaveCount(0);

  // And all the way back to the front cover. The band stays off.
  while (view > 0) {
    await page.keyboard.press('ArrowLeft');
    await settle(page, --view);
  }
  await expect(book(page)).toHaveAttribute('data-kind', 'closed-front');
  await expect(band(page)).toHaveCount(0);
  // No hint once the band is off (desktop v3 never shows one).
  await expect(page.locator('[data-testid="open-hint"][data-shown]')).toHaveCount(0);

  // It opens again without a band.
  await page.keyboard.press('ArrowRight');
  await settle(page, 1);
});

test('a short pull springs the band back; a long pull snaps it off and opens the book', async ({ page }) => {
  await page.goto('./');
  const start = await bandCentre(page);

  // 50px of pointer travel moves the band ~33px: short of the 70px snap.
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + 50, start.y, { steps: 10 });
  await page.mouse.up();
  await page.waitForTimeout(800);
  await expect(band(page)).toBeVisible();
  await expect(book(page)).toHaveAttribute('data-view', '0');
  const back = await bandCentre(page);
  expect(Math.abs(back.x - start.x)).toBeLessThan(2);

  // 160px of travel moves it ~104px: snaps.
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + 160, start.y, { steps: 16 });
  await page.mouse.up();
  await settle(page, 1);
  await expect(band(page)).toHaveCount(0);
});

test('"next" pulls the band off too; clicking the cover does not', async ({ page }) => {
  await page.goto('./');
  const box = await book(page).boundingBox();
  if (!box) throw new Error('no book');
  // The visible cover is the right half; click its middle.
  await page.mouse.click(box.x + box.width * 0.6, box.y + box.height / 2);
  await page.waitForTimeout(400);
  await expect(book(page)).toHaveAttribute('data-view', '0');
  await expect(band(page)).toBeVisible();

  await page.getByRole('button', { name: 'Open the book' }).click();
  await settle(page, 1);
});

test('the hint appears after a couple of idle seconds and stays (phones; v3 desktop has none)', async ({
  page,
  isMobile,
}) => {
  await page.goto('./');
  if (!isMobile) {
    await page.waitForTimeout(2500);
    await expect(page.getByTestId('open-hint')).toHaveCount(0);
    return;
  }
  const hint = page.getByTestId('open-hint');
  await expect(hint).not.toHaveAttribute('data-shown');
  await expect(hint).toHaveAttribute('data-shown', { timeout: 4000 });
  await page.mouse.move(10, 10);
  await page.waitForTimeout(300);
  await expect(hint).toHaveAttribute('data-shown');
});

test('the closed book floats, stops on hover, and lies still once open', async ({ page, isMobile }) => {
  test.skip(isMobile, 'hover only');
  await page.goto('./');
  const wrapper = page.locator('[data-floating]');
  await expect(wrapper).toHaveCount(1);
  const box = await book(page).boundingBox();
  if (!box) throw new Error('no book');
  await page.mouse.move(box.x + box.width * 0.6, box.y + box.height / 2);
  await expect(wrapper).toHaveCount(0);
  await page.mouse.move(5, 5);
  await expect(wrapper).toHaveCount(1);
  await page.getByRole('button', { name: 'Open the book' }).click();
  await settle(page, 1);
  await expect(wrapper).toHaveCount(0);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the band fades out, the book opens, and nothing floats', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('[data-floating]')).toHaveCount(0);
    await band(page).focus();
    await page.keyboard.press(' ');
    await settle(page, 1);
  });
});

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test.describe(`putting the band back on (${reducedMotion})`, () => {
    test.use({ reducedMotion });

    test('back on the front cover, the band can go back on, and comes off again', async ({ page }) => {
      const restore = page.getByRole('button', { name: 'Put the band back on' });
      await page.goto('./#/p/1');
      await settle(page, 1);
      // Only offered on the front cover.
      await expect(restore).toHaveCount(0);
      await page.getByRole('button', { name: 'Previous page' }).click();
      await settle(page, 0);
      await expect(band(page)).toHaveCount(0);

      await restore.click();
      await expect(band(page)).toBeVisible();
      await expect(band(page)).toHaveCSS('opacity', '1');
      await expect(band(page)).toBeFocused();
      await expect(restore).toHaveCount(0);
      // Shut again: the arrows can't turn the cover until the band comes off.
      await expect(book(page)).toHaveAttribute('data-view', '0');

      // Enter on the focused band takes it off and opens the book.
      await page.keyboard.press('Enter');
      await settle(page, 1);
      await expect(band(page)).toHaveCount(0);
    });
  });
}

test('a band put back on stays on when the layout switches between desktop and phone', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'resizes a desktop window');
  await page.goto('./#/p/1');
  await settle(page, 1);
  await page.getByRole('button', { name: 'Previous page' }).click();
  await settle(page, 0);
  await page.getByRole('button', { name: 'Put the band back on' }).click();
  await expect(band(page)).toBeVisible();
  await page.setViewportSize({ width: 412, height: 900 });
  await expect(book(page)).toHaveAttribute('data-mode', 'single');
  await expect(band(page)).toBeVisible();
});
