import { type Page, type Locator, expect } from '@playwright/test';
import { SELECTORS } from '../utils/selectors';

export class SidebarPage {
  readonly page: Page;
  readonly sidebar: Locator;
  readonly addAccountButton: Locator;
  readonly budgetName: Locator;
  readonly allAccountsBalance: Locator;
  readonly onBudgetBalance: Locator;
  readonly offBudgetBalance: Locator;

  constructor(page: Page) {
    this.page = page;
    this.sidebar = page.locator(SELECTORS.sidebar.root);
    this.addAccountButton = page.locator(SELECTORS.sidebar.addAccountButton);
    this.budgetName = page.locator(SELECTORS.sidebar.budgetName);
    this.allAccountsBalance = page.locator(SELECTORS.sidebar.allAccountsBalance);
    this.onBudgetBalance = page.locator(SELECTORS.sidebar.onBudgetBalance);
    this.offBudgetBalance = page.locator(SELECTORS.sidebar.offBudgetBalance);
  }

  async waitForReady() {
    await expect(this.sidebar).toBeVisible({ timeout: 30000 });
  }

  async clickAddAccount() {
    await this.addAccountButton.click();
  }

  async clickAccount(name: string) {
    await this.page.locator(`a:has-text("${name}")`).first().click();
  }

  async getAllAccountsBalance(): Promise<string> {
    return (await this.allAccountsBalance.textContent()) || '';
  }
}