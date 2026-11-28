import { expect, test, type Page } from '@playwright/test';

const book = (page: Page) => page.getByRole('region', { name: /head in the clouds/ });
const next = (page: Page) => page.getByRole('button', { name: /next page|open the book/i });
const prev = (page: Page) => page.getByRole('button', { name: 'Previous page' });

/** The book's layout box, ignoring transforms (the closed book floats and tilts). */
const layoutBox = (page: Page) =>
  book(page).evaluate((el: HTMLElement) => {
    let x = 0;
    let y = 0;
    for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) {
      x += n.offsetLeft;
      y += n.offsetTop;
    }
    return { x, y, width: el.offsetWidth, height: el.offsetHeight };
  });

/** Click next until the book rests on `view`, waiting for each flip to settle (no queued extra flips). */
async function goTo(page: Page, view: number) {
  let at = Number(await book(page).getAttribute('data-view'));
  while (at < view) {
    await next(page).click();
    at++;
    await expect(book(page)).toHaveAttribute('data-view', String(at));
  }
}

/** Sum of layout-shift entries so far (Chromium only), ignoring shifts right after input. */
async function cls(page: Page): Promise<number> {
  return page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let total = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as (PerformanceEntry & {
            value: number;
            hadRecentInput: boolean;
          })[]) {
            if (!entry.hadRecentInput) total += entry.value;
          }
        }).observe({ type: 'layout-shift', buffered: true });
        setTimeout(() => resolve(total), 300);
      }),
  );
}

test('every view can be reached with the buttons, both ways', async ({ page }) => {
  test.setTimeout(90_000); // ~26 animated flips
  await page.goto('./');
  await expect(page.getByTestId('page-pill')).toHaveText('cover');

  let view = 0;
  while (await next(page).isEnabled()) {
    await next(page).click();
    view++;
    await expect(book(page)).toHaveAttribute('data-view', String(view));
  }
  await expect(page.getByTestId('page-pill')).toHaveText('back cover');
  await expect(book(page)).toHaveAttribute('data-kind', 'closed-back');

  while (await prev(page).isEnabled()) {
    await prev(page).click();
    view--;
    await expect(book(page)).toHaveAttribute('data-view', String(view));
  }
  expect(view).toBe(0);
});

test('nothing shifts while images load', async ({ page, isMobile }) => {
  // Slow every page image down so the layout is measured before they arrive.
  await page.route('**/pages/*.webp', async (route) => {
    await new Promise((r) => setTimeout(r, 400));
    await route.continue();
  });
  await page.goto('./');
  const before = await layoutBox(page);
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  const after = await layoutBox(page);
  expect(after).toEqual(before);
  expect(await cls(page)).toBeLessThan(0.02);

  // On the temporary stacked phone layout the margins sit under the book and change height after each
  // flip, which pushes what's below them. Phase 6 replaces that layout with the MobileCard.
  if (isMobile) return;
  await goTo(page, 4);
  await page.waitForLoadState('networkidle');
  expect(await cls(page)).toBeLessThan(0.02);
});

test('full-bleed spread shows the two halves side by side', async ({ page, isMobile }) => {
  test.skip(isMobile, 'two-page layout; single pages are covered in mobile.spec');
  await page.goto('./');
  // Placeholder content: spread 3 ("rooftops") is the first full-bleed one.
  await goTo(page, 3);
  const halves = book(page).locator('[data-face="art"]:not([aria-hidden]) img');
  await expect(halves).toHaveCount(2);
  const faces = book(page).locator('[data-face]:not([aria-hidden])');
  const boxes = await Promise.all([faces.nth(0).boundingBox(), faces.nth(1).boundingBox()]);
  const [a, b] = boxes
    .filter((box): box is NonNullable<typeof box> => box !== null)
    .sort((p, q) => p.x - q.x);
  if (!a || !b) throw new Error('expected two visible faces');
  // The two visible faces meet at the spine.
  expect(Math.abs(a.x + a.width - b.x)).toBeLessThan(1.5);
});

test('screenshots', async ({ page }, info) => {
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: info.outputPath('0-cover.png') });
  for (const [view, name] of [
    [1, '1-single'],
    [3, '3-full-bleed'],
  ] as const) {
    await goTo(page, view);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: info.outputPath(`${name}.png`), fullPage: true });
  }
});
