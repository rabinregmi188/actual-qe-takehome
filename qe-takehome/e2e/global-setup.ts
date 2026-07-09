import { chromium, type FullConfig } from '@playwright/test';
import path from 'path';

import { BASE_URL, SERVER_PASSWORD } from './fixtures/constants';

process.env.PLAYWRIGHT_BROWSERS_PATH =
  process.env.PLAYWRIGHT_BROWSERS_PATH ?? path.join(__dirname, 'browsers');

async function clickButton(page: import('@playwright/test').Page, name: string, exact = false) {
  await page.getByRole('button', { name, exact }).evaluate((el: HTMLElement) => {
    el.click();
  });
}

async function globalSetup(_config: FullConfig) {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 60_000 });
  await page.waitForURL(/\/(bootstrap|login)/, { timeout: 120_000 });

  const onBootstrapWelcome = await page
    .getByRole('heading', { name: 'Welcome to Actual!' })
    .isVisible();

  if (onBootstrapWelcome) {
    const password = page.locator('input[placeholder="Password"]');
    const confirm = page.locator('input[placeholder="Confirm password"]');

    // The bootstrap screen can be either welcome-only or password-setup.
    if (!(await password.isVisible().catch(() => false))) {
      await clickButton(page, 'OK');
    }

    await password.waitFor({ state: 'visible', timeout: 60_000 });
    await confirm.waitFor({ state: 'visible', timeout: 60_000 });
    await password.fill(SERVER_PASSWORD);
    await confirm.fill(SERVER_PASSWORD);
    await clickButton(page, 'OK');
    await page.waitForURL(/\/login/, { timeout: 60_000 });
  }

  await page.waitForTimeout(10_000);
  await browser.close();
}

export default globalSetup;
