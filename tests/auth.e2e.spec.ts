import { expect, test } from '@playwright/test';

test('unauthenticated users land on the Google login screen first', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByTestId('google-sign-in-button')).toBeVisible();
  await expect(page.getByText('Gym Sign-up')).toBeVisible();
  await expect(page.getByText('Sign Up')).toBeVisible();
  await expect(page.getByText('Welcome! Manage, Track')).toBeVisible();
});

test('a callback token unlocks the protected app shell', async ({ page }) => {
  await page.route('http://127.0.0.1:3000/auth/me', async (route) => {
    await route.fulfill({
      body: JSON.stringify({
        user: {
          email: 'trainer@adlerclub.tech',
          id: 'trainer-1',
          name: 'Trainer',
          role: 'Trainer',
        },
      }),
      contentType: 'application/json',
      status: 200,
    });
  });

  await page.goto('/#token=jwt-value');

  await expect(page.getByText('Welcome, Trainer')).toBeVisible();
});
