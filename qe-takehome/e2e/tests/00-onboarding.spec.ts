import { test, expect } from '@playwright/test';

import { BASE_URL } from '../fixtures/constants';

test.describe('Feature 1: Server Access', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('TC-001: server is reachable and shows login after bootstrap', async ({
    page,
  }) => {
    await expect(async () => {
      const response = await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
      expect(response?.status()).toBe(200);
    }).toPass({ timeout: 120_000, intervals: [5_000] });

    await expect(async () => {
      await page.goto(`${BASE_URL}/login`, { waitUntil: 'domcontentloaded' });
      await expect(
        page.getByRole('heading', {
          name: /Sign in to this Actual instance|Welcome to Actual!/,
        }),
      ).toBeVisible();
    }).toPass({ timeout: 60_000, intervals: [3_000] });

    // If the server is uninitialized, /login may redirect to /bootstrap.
    // In that case, we should see the bootstrap password fields and the OK button.
    if (page.url().includes('/bootstrap')) {
      await expect(
        page.getByRole('textbox', { name: 'Password', exact: true }),
      ).toBeVisible();
      await expect(
        page.getByRole('textbox', { name: 'Confirm password' }),
      ).toBeVisible();
      await expect(page.getByRole('button', { name: 'OK' })).toBeVisible();
      return;
    }

    await expect(page.getByRole('textbox', { name: 'Password', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
  });
});
