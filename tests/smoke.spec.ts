import { expect, test } from '@playwright/test';

test('the web app boots to the required auth gate', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByText('Gym Sign-up', { exact: true })).toBeVisible();
  await expect(page.getByText('Sign Up', { exact: true })).toBeVisible();
  await expect(page.getByTestId('google-sign-in-button')).toBeVisible();
});
