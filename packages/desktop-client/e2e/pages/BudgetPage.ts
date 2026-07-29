import { type Page, type Locator, expect } from '@playwright/test';
import { SELECTORS } from '../utils/selectors';

export class BudgetPage {
  readonly page: Page;
  readonly pageRoot: Locator;
  readonly groups: Locator;
  readonly table: Locator;
  readonly groupRows: Locator;
  readonly categoryRows: Locator;
  readonly categoryName: Locator;
  readonly budgetedCell: Locator;
  readonly activityCell: Locator;
  readonly availableCell: Locator;
  readonly addGroupButton: Locator;
  readonly addCategoryButton: Locator;
  readonly monthPicker: Locator;

  constructor(page: Page) {
    this.page = page;
    this.pageRoot = page.locator(SELECTORS.budget.page);
    this.groups = page.locator(SELECTORS.budget.groups);
    this.table = page.locator(SELECTORS.budget.table);
    this.groupRows = page.locator(SELECTORS.budget.groupRow);
    this.categoryRows = page.locator(SELECTORS.budget.categoryRow);
    this.categoryName = page.locator(SELECTORS.budget.categoryName);
    this.budgetedCell = page.locator(SELECTORS.budget.budgetedCell);
    this.activityCell = page.locator(SELECTORS.budget.activityCell);
    this.availableCell = page.locator(SELECTORS.budget.availableCell);
    this.addGroupButton = page.locator(SELECTORS.budget.addGroupButton);
    this.addCategoryButton = page.locator(SELECTORS.budget.addCategoryButton);
    this.monthPicker = page.locator(SELECTORS.budget.monthPicker);
  }

  async waitForLoaded() {
    await expect(this.pageRoot).toBeVisible({ timeout: 15000 });
  }

  async clickAddGroup() {
    await this.addGroupButton.click();
  }

  async clickAddCategory() {
    await this.addCategoryButton.click();
  }

  async getGroupRows(): Promise<Locator> {
    return this.groupRows;
  }

  async getCategoryRows(): Promise<Locator> {
    return this.categoryRows;
  }

  async selectMonth(month: string) {
    await this.monthPicker.selectOption(month);
  }
}