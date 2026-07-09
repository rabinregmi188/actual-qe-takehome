import { expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

type TransactionEntry = {
  debit?: string;
  credit?: string;
  payee?: string;
  notes?: string;
  category?: string;
};

export class AccountPage {
  readonly page: Page;
  readonly accountName: Locator;
  readonly accountBalance: Locator;
  readonly addNewTransactionButton: Locator;
  readonly newTransactionRow: Locator;
  readonly addTransactionButton: Locator;
  readonly transactionTable: Locator;
  readonly transactionTableRow: Locator;

  constructor(page: Page) {
    this.page = page;
    this.accountName = page.getByTestId('account-name');
    this.accountBalance = page.getByTestId('account-balance');
    this.addNewTransactionButton = page.getByRole('button', { name: 'Add New' });
    this.newTransactionRow = page.getByTestId('new-transaction').getByTestId('row');
    this.addTransactionButton = page.getByTestId('add-button');
    this.transactionTable = page.getByTestId('transaction-table');
    this.transactionTableRow = this.transactionTable.getByTestId('row');
  }

  async waitFor(...options: Parameters<Locator['waitFor']>) {
    await this.transactionTable.waitFor(...options);
  }

  getNthTransaction(index: number) {
    const row = this.transactionTableRow.nth(index);
    return {
      payee: row.getByTestId('payee'),
      notes: row.getByTestId('notes'),
      category: row.getByTestId('category'),
      debit: row.getByTestId('debit'),
      credit: row.getByTestId('credit'),
    };
  }

  async createSingleTransaction(transaction: TransactionEntry) {
    await this.addNewTransactionButton.evaluate((el: HTMLElement) => el.click());
    await this.fillTransactionFields(this.newTransactionRow, transaction);
    await this.addTransactionButton.click();
    await this.page.getByRole('button', { name: 'Cancel' }).click();

    const rowMatcher =
      transaction.notes ?? transaction.payee ?? transaction.debit ?? '';
    await expect(this.transactionTableRow.filter({ hasText: rowMatcher }).first()).toBeVisible({
      timeout: 30_000,
    });
  }

  private async fillTransactionFields(row: Locator, transaction: TransactionEntry) {
    if (transaction.debit) {
      const debitCell = row.getByTestId('debit');
      await debitCell.click();
      const debitInput = debitCell.getByRole('textbox');
      await debitInput.fill('');
      await debitInput.pressSequentially(transaction.debit);
      await this.page.keyboard.press('Tab');
    }

    if (transaction.credit) {
      const creditCell = row.getByTestId('credit');
      await creditCell.click();
      const creditInput = creditCell.getByRole('textbox');
      await creditInput.fill('');
      await creditInput.pressSequentially(transaction.credit);
      await this.page.keyboard.press('Tab');
    }

    if (transaction.payee) {
      const payeeCell = row.getByTestId('payee');
      await payeeCell.click();
      const payeeInput = payeeCell.getByRole('textbox');
      await payeeInput.fill('');
      await payeeInput.pressSequentially(transaction.payee);
      await this.page.keyboard.press('Tab');
    }

    if (transaction.notes) {
      const notesCell = row.getByTestId('notes');
      await notesCell.click();
      const notesInput = notesCell.getByRole('combobox');
      await notesInput.fill('');
      await notesInput.pressSequentially(transaction.notes);
      await this.page.keyboard.press('Tab');
    }

    if (transaction.category) {
      const categoryCell = row.getByTestId('category');
      await categoryCell.click();
      const categoryInput = categoryCell.getByRole('textbox');
      await categoryInput.fill('');
      await categoryInput.pressSequentially(transaction.category);
      await this.page.keyboard.press('Tab');
    }
  }
}
