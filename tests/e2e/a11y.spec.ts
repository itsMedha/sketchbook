import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const book = (page: Page) => page.getByRole('region', { name: /head in the clouds/ });

async function settled(page: Page) {
  await expect(book(page)).not.toHaveAttribute('data-flipping', { timeout: 10_000 });
}

/** Serious and critical axe violations, summarised so a failure says what and where. */
async function serious(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  return violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}

const states: { name: string; open: (page: Page) => Promise<void> }[] = [
  { name: 'closed cover', open: async (page) => void (await page.goto('./')) },
  {
    name: 'open spread',
    open: async (page) => {
      await page.goto('./#/p/1');
      await settled(page);
      await page.waitForTimeout(2500); // notes written on, arrows drawn
    },
  },
  {
    name: 'back cover',
    open: async (page) => {
      await page.goto('./#/end');
      await settled(page);
    },
  },
  {
    name: 'grid',
    open: async (page) => {
      await page.goto('./#/p/2');
      await settled(page);
      await page.keyboard.press('g');
      await expect(page.getByRole('dialog', { name: 'All spreads' })).toBeVisible();
      await page.waitForTimeout(900);
    },
  },
  {
    name: 'lightbox',
    open: async (page) => {
      await page.goto('./#/p/1');
      await settled(page);
      await page.keyboard.press('z');
      await expect(page.getByRole('dialog', { name: 'Zoomed drawing' })).toBeVisible();
    },
  },
];

for (const s of states) {
  test(`no serious accessibility issues: ${s.name}`, async ({ page }) => {
    await s.open(page);
    expect(await serious(page)).toEqual([]);
  });
}

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('no serious accessibility issues on an open spread', async ({ page }) => {
    await page.goto('./#/p/1');
    await settled(page);
    expect(await serious(page)).toEqual([]);
  });

  test('a flip is a quick crossfade and the book stays fully usable', async ({ page }) => {
    await page.goto('./#/p/2');
    await settled(page);
    await page.keyboard.press('ArrowRight');
    // The book lands at once; a snapshot of the old pages fades away on top.
    await expect(book(page)).toHaveAttribute('data-spread', '3');
    await expect(page.getByTestId('crossfade-ghost')).toHaveCount(1);
    await expect(page.getByTestId('crossfade-ghost')).toHaveCount(0, { timeout: 1000 });
    // No page rotates.
    await expect(book(page).locator('[data-live]')).toHaveCount(0);

    // Opening from the cover is a crossfade too.
    await page.goto('./');
    await page.getByRole('button', { name: 'Remove elastic band' }).focus();
    await page.keyboard.press('Enter');
    await expect(book(page)).toHaveAttribute('data-spread', '1', { timeout: 3000 });
    await expect(page.getByRole('button', { name: 'Next page' })).toBeFocused();
  });
});

test('Home and End go to the covers; the live region says where the book is', async ({ page }) => {
  await page.goto('./#/p/4');
  await settled(page);
  await page.keyboard.press('End');
  await expect(book(page)).toHaveAttribute('data-kind', 'closed-back', { timeout: 10_000 });
  await settled(page);
  await expect(page.getByTestId('live-region')).toHaveText('Back cover');

  await page.keyboard.press('Home');
  await expect(book(page)).toHaveAttribute('data-kind', 'closed-front', { timeout: 10_000 });
  await settled(page);
  await expect(page.getByTestId('live-region')).toHaveText('Front cover');

  await page.keyboard.press('ArrowRight');
  await expect(book(page)).toHaveAttribute('data-spread', '1', { timeout: 10_000 });
  await settled(page);
  await expect(page.getByTestId('live-region')).toHaveText(/^Spread 1 of \d+, Cat and fish$/);
});

test('removing the band from the keyboard moves focus to the next button', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Remove elastic band' }).focus();
  await page.keyboard.press('Enter');
  await expect(book(page)).toHaveAttribute('data-spread', '1', { timeout: 10_000 });
  await expect(page.getByRole('button', { name: 'Next page' })).toBeFocused();
});

// Phones at night (layout v3): the photos, the frosted controls and the paper card in dark mode.
// Desktop's night checks live in desk.spec.
test.describe('phones at night', () => {
  test.use({ colorScheme: 'dark' });

  for (const s of states) {
    test(`no serious accessibility issues at night: ${s.name}`, async ({ page, isMobile }) => {
      test.skip(!isMobile, 'desk.spec covers desktop at night');
      await s.open(page);
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      expect(await serious(page)).toEqual([]);
    });
  }
});
