import { expect, test } from '@playwright/test';

test('shows the navy stage', async ({ page }) => {
  await page.goto('./');
  const stage = page.getByTestId('stage');
  await expect(stage).toBeVisible();
  await expect(stage).toHaveCSS('background-color', 'rgb(28, 32, 51)');
});
