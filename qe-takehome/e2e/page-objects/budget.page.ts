import type { Locator, Page } from '@playwright/test';

export class BudgetPage {
  readonly page: Page;
  readonly budgetTable: Locator;
  readonly budgetSummary: Locator;

  constructor(page: Page) {
    this.page = page;
    this.budgetTable = page.getByTestId('budget-table');
    this.budgetSummary = page.getByTestId('budget-summary');
  }

  async waitFor(...options: Parameters<Locator['waitFor']>) {
    await this.budgetTable.waitFor(...options);
  }

  categoryRow(categoryName: string) {
    return this.budgetTable.getByTestId('row').filter({ hasText: categoryName }).first();
  }

  async setBudgetedAmount(categoryName: string, amount: string) {
    const row = this.categoryRow(categoryName);
    const budgetCell = row.getByTestId('budget').first();
    await budgetCell.click();
    const input = budgetCell.locator('input');
    await input.waitFor({ state: 'visible' });
    await input.fill(amount);
    await input.press('Enter');
  }

  async getCategorySpent(categoryName: string) {
    const spent = this.categoryRow(categoryName).getByTestId('category-month-spent');
    return (await spent.textContent())?.trim() ?? '';
  }
}
