import type { Page } from '@playwright/test';

import { AccountPage } from './account.page';
import { BudgetPage } from './budget.page';

export class Navigation {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async goToAccountPage(accountName: string) {
    await this.page
      .getByRole('link', { name: new RegExp(`^${accountName}`) })
      .click();
    const accountPage = new AccountPage(this.page);
    await accountPage.waitFor();
    return accountPage;
  }

  async goToBudgetPage() {
    await this.page.getByRole('link', { name: 'Budget', exact: true }).click();
    const budgetPage = new BudgetPage(this.page);
    await budgetPage.waitFor({ state: 'visible' });
    return budgetPage;
  }
}
