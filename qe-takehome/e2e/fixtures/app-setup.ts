import type { Page } from '@playwright/test';

import { BASE_URL } from './constants';

async function clickButton(page: Page, name: string | RegExp, exact = false) {
  await page.getByRole('button', { name, exact }).evaluate((el: HTMLElement) => {
    el.click();
  });
}

async function fillReactInput(page: Page, label: string, value: string) {
  const input = page.getByLabel(label);
  await input.evaluate((el, val) => {
    const field = el as HTMLInputElement;
    const setter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )?.set;
    setter?.call(field, val);
    field.dispatchEvent(new Event('input', { bubbles: true }));
  }, value);
}

export async function bootstrapServerIfNeeded(page: Page) {
  const { SERVER_PASSWORD } = await import('./constants');

  // The server can take a bit to initialize after a clean Docker start.
  // Also, /login may redirect to /bootstrap until a password is set.
  for (let attempt = 0; attempt < 6; attempt++) {
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    await page
      .waitForURL(/\/(bootstrap|login)/, { timeout: 60_000 })
      .catch(() => {});

    const onBootstrapWelcome = await page
      .getByRole('heading', { name: 'Welcome to Actual!' })
      .isVisible();

    if (!onBootstrapWelcome) {
      return;
    }

    const password = page.locator('input[placeholder="Password"]');
    const confirm = page.locator('input[placeholder="Confirm password"]');

    // The bootstrap screen can be in two states:
    // 1) welcome-only (password inputs hidden) -> click OK to reveal inputs
    // 2) password setup (inputs visible) -> fill and submit
    if (!(await password.isVisible().catch(() => false))) {
      await clickButton(page, 'OK');
    }

    await password.waitFor({ state: 'visible', timeout: 30_000 });
    await confirm.waitFor({ state: 'visible', timeout: 30_000 });
    await password.fill(SERVER_PASSWORD);
    await confirm.fill(SERVER_PASSWORD);
    await clickButton(page, 'OK');

    try {
      await page.waitForURL(/\/login/, { timeout: 30_000 });
      return;
    } catch {
      // still bootstrapping; retry
      await page.waitForTimeout(2000 * (attempt + 1));
    }
  }

  throw new Error('Failed to bootstrap server password');
}

export async function signIn(page: Page) {
  const { SERVER_PASSWORD } = await import('./constants');

  await bootstrapServerIfNeeded(page);
  await page.goto(`${BASE_URL}/login`, { waitUntil: 'domcontentloaded' });

  // If /login redirects back to /bootstrap, finish bootstrap and retry.
  if (page.url().includes('/bootstrap')) {
    await bootstrapServerIfNeeded(page);
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'domcontentloaded' });
  }

  for (let attempt = 0; attempt < 8; attempt++) {
    if (await page.getByText('Too many requests').isVisible()) {
      await page.waitForTimeout(5000 * (attempt + 1));
      await page.goto(`${BASE_URL}/login`, { waitUntil: 'domcontentloaded' });
      continue;
    }

    // If we're still on bootstrap (e.g. password was not accepted yet), retry bootstrap.
    const onBootstrapWelcome = await page
      .getByRole('heading', { name: 'Welcome to Actual!' })
      .isVisible();
    if (onBootstrapWelcome) {
      await bootstrapServerIfNeeded(page);
      await page.goto(`${BASE_URL}/login`, { waitUntil: 'domcontentloaded' });
      continue;
    }

    const onLoginPage = await page
      .getByRole('heading', { name: 'Sign in to this Actual instance' })
      .isVisible();

    if (onLoginPage) {
      const loginPassword = page.getByRole('textbox', { name: 'Password', exact: true });
      await loginPassword.fill(SERVER_PASSWORD);
      await clickButton(page, 'Sign in');
      await page.waitForTimeout(2000);
      return;
    }

    await page.waitForTimeout(2000);
  }

  throw new Error('Unable to sign in — login form not available');
}

export async function openFreshBudget(page: Page) {
  await page.goto(`${BASE_URL}/accounts`, { waitUntil: 'domcontentloaded' });

  const startFresh = page.getByRole('button', { name: 'Start fresh' });
  if (await startFresh.isVisible()) {
    await clickButton(page, 'Start fresh');
  }

  const createNewFile = page.getByRole('button', { name: 'Create new file' });
  if (await createNewFile.isVisible()) {
    await page.getByText('My Finances', { exact: true }).click();
  }

  await page
    .getByRole('button', { name: 'Add account' })
    .first()
    .waitFor({ state: 'visible', timeout: 30_000 });
}

export async function createLocalAccount(
  page: Page,
  data: { name: string; balance: number; offBudget?: boolean },
) {
  await page.getByRole('button', { name: 'Add account' }).first().click();
  await clickButton(page, 'Create a local account');
  await page
    .getByRole('heading', { name: 'Create Local Account' })
    .waitFor({ state: 'visible' });

  await fillReactInput(page, 'Name', data.name);
  await fillReactInput(page, 'Balance', String(data.balance));

  if (data.offBudget) {
    await page.getByLabel('Off budget').click();
  }

  await clickButton(page, 'Create', true);
  await page.getByTestId('add-local-account-modal').waitFor({ state: 'hidden' });
  await page.getByTestId('transaction-table').waitFor({ state: 'visible' });
}
