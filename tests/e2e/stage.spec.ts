import { expect, test } from '@playwright/test';

test('phones keep the navy stage; desktop sits on the v3 photo desk', async ({ page, isMobile }) => {
  await page.goto('./');
  const stage = page.getByTestId('stage');
  await expect(stage).toBeVisible();
  if (isMobile) {
    await expect(stage).toHaveCSS('background-color', 'rgb(28, 32, 51)');
    await expect(page.getByTestId('desk')).toHaveCount(0);
  } else {
    await expect(stage).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(page.getByTestId('desk')).toBeVisible();
  }
});
