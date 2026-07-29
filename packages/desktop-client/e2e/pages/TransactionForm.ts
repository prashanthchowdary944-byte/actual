import { type Page, type Locator, expect } from '@playwright/test';
import { SELECTORS } from '../utils/selectors';

export class TransactionForm {
  readonly page: Page;
  readonly newTransactionRow: Locator;
  readonly payeeInput: Locator;
  readonly amountInput: Locator;
  readonly categoryInput: Locator;
  readonly dateInput: Locator;
  readonly notesInput: Locator;
  readonly saveButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.newTransactionRow = page.locator(SELECTORS.transaction.newTransactionRow);
    this.payeeInput = page.locator(SELECTORS.transaction.payeeInput).first();
    this.amountInput = page.locator(SELECTORS.transaction.amountInput).first();
    this.categoryInput = page.locator(SELECTORS.transaction.categoryInput).first();
    this.dateInput = page.locator(SELECTORS.transaction.dateInput).first();
    this.notesInput = page.locator(SELECTORS.transaction.notesInput).first();
    this.saveButton = page.locator(SELECTORS.transaction.saveButton).first();
    this.cancelButton = page.locator(SELECTORS.transaction.cancelButton).first();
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
    await this.page.waitForLoadState('networkidle');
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
  }
}