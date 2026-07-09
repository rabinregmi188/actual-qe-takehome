import { test as base, expect } from '@playwright/test';
import type { BrowserContext } from '@playwright/test';

import { signIn } from './app-setup';
import { BASE_URL } from './constants';

async function openBudget(page: import('@playwright/test').Page) {
  const startFresh = page.getByRole('button', { name: 'Start fresh' });
  const myFinances = page.getByText('My Finances', { exact: true });
  const createNewFile = page.getByRole('button', { name: 'Create new file' });

  if (await startFresh.isVisible()) {
    await startFresh.evaluate((el: HTMLElement) => el.click());
  } else if (await myFinances.isVisible()) {
    await myFinances.click();
  } else if (await createNewFile.isVisible()) {
    await createNewFile.evaluate((el: HTMLElement) => el.click());
  }

  await page
    .getByRole('button', { name: 'Add account' })
    .first()
    .waitFor({ state: 'visible', timeout: 30_000 });
}

export const test = base.extend<{}, { workerContext: BrowserContext }>({
  workerContext: [
    async ({ browser }, use) => {
      const context = await browser.newContext();
      const page = await context.newPage();

      await page.waitForTimeout(8_000);
      await signIn(page);
      await openBudget(page);
      await page.close();

      await use(context);
      await context.close();
    },
    { scope: 'worker' },
  ],

  page: async ({ workerContext }, use) => {
    const page = await workerContext.newPage();
    await page.goto(`${BASE_URL}/accounts`, { waitUntil: 'domcontentloaded' });
    await page
      .getByRole('button', { name: 'Add account' })
      .first()
      .waitFor({ state: 'visible', timeout: 30_000 });
    await use(page);
    await page.close();
  },
});

export { expect };
