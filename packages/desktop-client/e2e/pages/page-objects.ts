import { Page, Locator, expect } from '@playwright/test';
import { SELECTORS } from '../utils/selectors';

export class BasePage {
  constructor(protected page: Page) {}

  async waitForLoaded() {
    await this.page.waitForLoadState('domcontentloaded');
    await this.page.waitForLoadState('networkidle');
  }

  async waitForSelector(selector: string, options?: { timeout?: number }) {
    await this.page.waitForSelector(selector, { timeout: options?.timeout || 10000 });
  }
}

export class SidebarPage extends BasePage {
  async waitForReady() {
    await this.waitForSelector(SELECTORS.sidebar.budgetName);
  }

  async clickAddAccount() {
    await this.page.click(SELECTORS.sidebar.addAccountButton);
  }

  async clickAccount(name: string) {
    // Find account by text content in the sidebar
    const accountLink = this.page.locator(`text="${name}"`).first();
    await accountLink.click();
  }

  async getAccountNames(): Promise<string[]> {
    const accounts = this.page.locator(SELECTORS.sidebar.accountName);
    const count = await accounts.count();
    const names: string[] = [];
    for (let i = 0; i < count; i++) {
      const name = await accounts.nth(i).textContent();
      if (name) names.push(name.trim());
    }
    return names;
  }

  async getBalance(testId: string) {
    return this.page.locator(SELECTORS.sidebar.accountBalance(testId)).textContent();
  }
}

export class AddAccountModal extends BasePage {
  get modal() {
    return this.page.locator(SELECTORS.modals.modal).first();
  }

  get createLocalAccountButton() {
    return this.page.locator(SELECTORS.addAccountModal.createLocalAccountButton);
  }

  get nameInput() {
    return this.page.locator(SELECTORS.addAccountModal.nameInput);
  }

  get balanceInput() {
    return this.page.locator(SELECTORS.addAccountModal.balanceInput);
  }

  get offBudgetCheckbox() {
    return this.page.locator(SELECTORS.addAccountModal.offBudgetCheckbox);
  }

  get createButton() {
    return this.page.locator(SELECTORS.addAccountModal.createButton);
  }

  get closeButton() {
    return this.page.locator(SELECTORS.addAccountModal.closeButton);
  }

  async createLocalAccount(name: string, balance: string = '0', offBudget = false) {
    await this.createLocalAccountButton.click();
    await this.waitForSelector(SELECTORS.addAccountModal.nameInput);

    await this.nameInput.fill(name);
    await this.balanceInput.fill(balance);

    if (offBudget) {
      const isChecked = await this.offBudgetCheckbox.isChecked();
      if (!isChecked) {
        await this.offBudgetCheckbox.click();
      }
    }

    await this.createButton.click();
    await this.waitForLoaded();
  }

  async close() {
    await this.closeButton.click();
  }
}

export class AccountPage extends BasePage {
  get header() {
    return this.page.locator(SELECTORS.accountPage.header);
  }

  get balance() {
    return this.page.locator(SELECTORS.accountPage.balance);
  }

  get newTransactionButton() {
    return this.page.locator(SELECTORS.accountPage.newTransactionButton);
  }

  get transactionTable() {
    return this.page.locator(SELECTORS.accountPage.transactionTable);
  }

  get transactionRows() {
    return this.page.locator(SELECTORS.accountPage.transactionRow);
  }

  async waitForLoaded() {
    await this.waitForSelector(SELECTORS.accountPage.header);
  }

  async getHeaderText() {
    return this.header.textContent();
  }

  async getBalance() {
    return this.balance.textContent();
  }

  async clickNewTransaction() {
    await this.newTransactionButton.click();
  }

  async waitForTransactionRow() {
    await this.waitForSelector(SELECTORS.accountPage.transactionRow);
  }
}

export class TransactionForm extends BasePage {
  get newTransactionRow() {
    return this.page.locator(SELECTORS.transaction.newTransactionRow);
  }

  get payeeInput() {
    return this.page.locator(SELECTORS.transaction.payeeInput).first();
  }

  get amountInput() {
    return this.page.locator(SELECTORS.transaction.amountInput).first();
  }

  get categoryInput() {
    return this.page.locator(SELECTORS.transaction.categoryInput).first();
  }

  get dateInput() {
    return this.page.locator(SELECTORS.transaction.dateInput).first();
  }

  get notesInput() {
    return this.page.locator(SELECTORS.transaction.notesInput).first();
  }

  get saveButton() {
    return this.page.locator(SELECTORS.transaction.saveButton);
  }

  get cancelButton() {
    return this.page.locator(SELECTORS.transaction.cancelButton);
  }

  get transactionTable() {
    return this.page.locator(SELECTORS.transaction.table);
  }

  get transactionRows() {
    return this.page.locator(SELECTORS.transaction.row);
  }

  async isNewTransactionVisible() {
    return this.newTransactionRow.isVisible();
  }

  async fillPayee(payee: string) {
    await this.payeeInput.fill(payee);
  }

  async fillAmount(amount: string) {
    await this.amountInput.fill(amount);
  }

  async fillCategory(category: string) {
    await this.categoryInput.fill(category);
  }

  async fillDate(date: string) {
    await this.dateInput.fill(date);
  }

  async fillNotes(notes: string) {
    await this.notesInput.fill(notes);
  }

  async clickSave() {
    await this.saveButton.click();
  }

  async clickCancel() {
    await this.cancelButton.click();
  }

  async createTransaction(data: {
    payee: string;
    amount: string;
    category?: string;
    date?: string;
    notes?: string;
  }) {
    await this.fillPayee(data.payee);
    await this.fillAmount(data.amount);
    if (data.category) await this.fillCategory(data.category);
    if (data.date) await this.fillDate(data.date);
    if (data.notes) await this.fillNotes(data.notes);
    await this.clickSave();
    await this.waitForLoaded();
  }
}

export class BudgetPage extends BasePage {
  get page() {
    return this.page.locator(SELECTORS.budget.page);
  }

  get groups() {
    return this.page.locator(SELECTORS.budget.groups);
  }

  get table() {
    return this.page.locator(SELECTORS.budget.table);
  }

  get groupRows() {
    return this.page.locator(SELECTORS.budget.groupRow);
  }

  get categoryRows() {
    return this.page.locator(SELECTORS.budget.categoryRow);
  }

  get categoryName() {
    return this.page.locator(SELECTORS.budget.categoryName);
  }

  get budgetedCell() {
    return this.page.locator(SELECTORS.budget.budgetedCell);
  }

  get activityCell() {
    return this.page.locator(SELECTORS.budget.activityCell);
  }

  get availableCell() {
    return this.page.locator(SELECTORS.budget.availableCell);
  }

  get addGroupButton() {
    return this.page.locator(SELECTORS.budget.addGroupButton);
  }

  get addCategoryButton() {
    return this.page.locator(SELECTORS.budget.addCategoryButton);
  }

  get monthPicker() {
    return this.page.locator(SELECTORS.budget.monthPicker);
  }

  async isLoaded() {
    await this.waitForSelector(SELECTORS.budget.page);
  }

  async clickAddGroup() {
    await this.addGroupButton.click();
  }

  async clickAddCategory() {
    await this.addCategoryButton.click();
  }

  async selectMonth(month: string) {
    await this.monthPicker.selectOption(month);
  }
}

export class ModalPage extends BasePage {
  get modal() {
    return this.page.locator(SELECTORS.modals.modal);
  }

  get header() {
    return this.page.locator(SELECTORS.modals.header);
  }

  get closeButton() {
    return this.page.locator(SELECTORS.modals.closeButton);
  }

  get confirmButton() {
    return this.page.locator(SELECTORS.modals.confirmButton);
  }

  get cancelButton() {
    return this.page.locator(SELECTORS.modals.cancelButton);
  }

  async isVisible() {
    return this.modal.isVisible();
  }

  async clickConfirm() {
    await this.confirmButton.click();
  }

  async clickCancel() {
    await this.cancelButton.click();
  }

  async close() {
    await this.closeButton.click();
  }
}