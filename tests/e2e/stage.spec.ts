import { expect, test } from '@playwright/test';

test('both layouts sit on the day/night photos: portrait on phones, the v3 desk on desktop', async ({
  page,
  isMobile,
}) => {
  await page.goto('./');
  const stage = page.getByTestId('stage');
  await expect(stage).toBeVisible();
  await expect(stage).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  if (isMobile) {
    await expect(page.getByTestId('desk')).toHaveCount(0);
    const bg = page.getByTestId('phone-desk').locator('[aria-hidden]').first();
    await expect(bg).toHaveCSS('background-image', /bg-light-mobile/);
  } else {
    await expect(page.getByTestId('phone-desk')).toHaveCount(0);
    await expect(page.getByTestId('desk')).toBeVisible();
  }
});
