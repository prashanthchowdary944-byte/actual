import { type Page, type Locator, expect } from '@playwright/test';
import { SELECTORS } from '../utils/selectors';

export class AddAccountModal {
  readonly page: Page;
  readonly modal: Locator;
  readonly createLocalAccountButton: Locator;
  readonly nameInput: Locator;
  readonly balanceInput: Locator;
  readonly offBudgetCheckbox: Locator;
  readonly createButton: Locator;
  readonly closeButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.modal = page.locator(SELECTORS.addAccountModal.modal).first();
    this.createLocalAccountButton = page.locator(SELECTORS.addAccountModal.createLocalAccountButton);
    this.nameInput = page.locator(SELECTORS.addAccountModal.nameInput);
    this.balanceInput = page.locator(SELECTORS.addAccountModal.balanceInput);
    this.offBudgetCheckbox = page.locator(SELECTORS.addAccountModal.offBudgetCheckbox);
    this.createButton = page.locator(SELECTORS.addAccountModal.createButton);
    this.closeButton = page.locator(SELECTORS.addAccountModal.closeButton);
  }

  async isVisible() {
    await expect(this.modal).toBeVisible({ timeout: 10000 });
  }

  async createLocalAccount(name: string, balance: string = '0', offBudget = false) {
    await this.createLocalAccountButton.click();
    await expect(this.nameInput).toBeVisible({ timeout: 5000 });

    await this.nameInput.fill(name);
    await this.balanceInput.fill(balance);

    if (offBudget) {
      const isChecked = await this.offBudgetCheckbox.isChecked();
      if (!isChecked) {
        await this.offBudgetCheckbox.click();
      }
    }

    await this.createButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  async close() {
    await this.closeButton.click();
  }
}