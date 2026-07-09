import { test, expect } from '../fixtures/authenticated';

import { createLocalAccount } from '../fixtures/app-setup';
import { AccountPage } from '../page-objects/account.page';
import { Navigation } from '../page-objects/navigation';

test.describe('Actual Budget E2E', () => {
  test.describe.configure({ mode: 'serial' });

  let accountName: string;

  test('TC-003: user can start a fresh budget', async ({ page }) => {
    const accountPage = new AccountPage(page);
    await expect(accountPage.accountName).toHaveText('All Accounts');
    await expect(page.getByRole('button', { name: 'Add account' }).first()).toBeVisible();
  });

  test('TC-004: user can create an on-budget account with initial balance', async ({
    page,
  }) => {
    await createLocalAccount(page, { name: 'QE Checking', balance: 1000 });

    const accountPage = new AccountPage(page);
    await expect(accountPage.accountName).toHaveText('QE Checking');
    await expect(accountPage.accountBalance).toHaveText('1,000.00');

    const startingBalance = accountPage.getNthTransaction(0);
    await expect(startingBalance.payee).toHaveText('Starting Balance');
    await expect(startingBalance.credit).toHaveText('1,000.00');
    await expect(startingBalance.category).toHaveText('Starting Balances');
  });

  test('TC-005: account appears in sidebar navigation', async ({ page }) => {
    await createLocalAccount(page, { name: 'QE Savings', balance: 500 });

    const navigation = new Navigation(page);
    const accountPage = await navigation.goToAccountPage('QE Savings');

    await expect(accountPage.accountName).toHaveText('QE Savings');
    await expect(accountPage.accountBalance).toHaveText('500.00');
  });

  test.beforeEach(async ({ page }, testInfo) => {
    if (testInfo.title.startsWith('TC-00')) {
      return;
    }

    accountName = `QE-Acct-${testInfo.testId.slice(-6)}`;
    await createLocalAccount(page, { name: accountName, balance: 1000 });
  });

  test('TC-010: user can add a manual expense transaction', async ({ page }) => {
    const accountPage = new AccountPage(page);

    await accountPage.createSingleTransaction({
      payee: 'Grocery Store',
      notes: 'Weekly groceries',
      debit: '25.50',
    });

    const transaction = accountPage.transactionTableRow
      .filter({ hasText: 'Weekly groceries' })
      .first();

    await expect(transaction.getByTestId('notes')).toHaveText('Weekly groceries');
    await expect(transaction.getByTestId('debit')).toHaveText('25.50');
    await expect(transaction.getByTestId('payee')).toHaveText('Grocery Store');
  });

  test('TC-011: user can categorize a transaction', async ({ page }) => {
    const accountPage = new AccountPage(page);

    await accountPage.createSingleTransaction({
      payee: 'Coffee Shop',
      category: 'Food',
      debit: '4.75',
    });

    const transaction = accountPage.transactionTableRow
      .filter({ hasText: 'Coffee Shop' })
      .first();
    await expect(transaction.getByTestId('category')).toHaveText('Food');
  });

  test('TC-012: account balance updates after expense', async ({ page }) => {
    const accountPage = new AccountPage(page);

    await accountPage.createSingleTransaction({
      payee: 'Gas Station',
      debit: '50.00',
    });

    await expect(accountPage.accountBalance).toHaveText('950.00');
  });

  test('TC-013: user can allocate funds to a budget category', async ({ page }) => {
    const navigation = new Navigation(page);
    const budgetPage = await navigation.goToBudgetPage();

    await budgetPage.setBudgetedAmount('Food', '200');

    const foodRow = budgetPage.categoryRow('Food');
    await expect(foodRow.getByTestId('budget').first()).toContainText('200');
  });

  test('TC-014: category spent reflects categorized transaction', async ({ page }) => {
    const navigation = new Navigation(page);
    const accountPage = await navigation.goToAccountPage(accountName);

    await accountPage.createSingleTransaction({
      payee: 'Restaurant',
      // Use a default category that exists in a fresh budget and hasn't
      // been used by earlier tests in this serial suite.
      category: 'General',
      debit: '32.10',
    });

    const budgetPage = await navigation.goToBudgetPage();
    const generalSpent = budgetPage
      .categoryRow('General')
      .getByTestId('category-month-spent');
    await expect(generalSpent).toContainText('32.10');
  });

  test('TC-015: envelope summary shows available funds after allocation', async ({
    page,
  }) => {
    const navigation = new Navigation(page);
    const budgetPage = await navigation.goToBudgetPage();

    await budgetPage.setBudgetedAmount('Food', '100');

    const summary = budgetPage.budgetSummary.first();
    await expect(summary.getByText('Available funds')).toBeVisible();
    await expect(summary.getByText('Budgeted')).toBeVisible();
  });
});
