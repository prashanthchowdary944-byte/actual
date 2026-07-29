import { type Page, type Locator, expect } from '@playwright/test';
import { SELECTORS } from '../utils/selectors';

export class AccountPage {
  readonly page: Page;
  readonly header: Locator;
  readonly balance: Locator;
  readonly newTransactionButton: Locator;
  readonly reconcileButton: Locator;
  readonly closeAccountButton: Locator;
  readonly transactionTable: Locator;

  constructor(page: Page) {
    this.page = page;
    this.header = page.locator(SELECTORS.accountPage.header);
    this.balance = page.locator(SELECTORS.accountPage.balance);
    this.newTransactionButton = page.locator(SELECTORS.accountPage.newTransactionButton);
    this.reconcileButton = page.locator(SELECTORS.accountPage.reconcileButton);
    this.closeAccountButton = page.locator(SELECTORS.accountPage.closeAccountButton);
    this.transactionTable = page.locator(SELECTORS.accountPage.transactionTable);
  }

  get transactionRows(): Locator {
    return this.page.locator(SELECTORS.accountPage.transactionRow);
  }

  async waitForLoaded() {
    await expect(this.header).toBeVisible({ timeout: 15000 });
  }

  async getHeaderText(): Promise<string> {
    return (await this.header.textContent()) || '';
  }

  async getBalance(): Promise<string> {
    return (await this.balance.textContent()) || '';
  }

  async clickNewTransaction() {
    await this.newTransactionButton.click();
  }

  async clickReconcile() {
    await this.reconcileButton.click();
  }

  async getTransactionRows(): Promise<Locator> {
    return this.page.locator(SELECTORS.accountPage.transactionRow);
  }

  async waitForTransactionRow() {
    await expect(this.page.locator(SELECTORS.accountPage.transactionRow).first()).toBeVisible({ timeout: 10000 });
  }
}