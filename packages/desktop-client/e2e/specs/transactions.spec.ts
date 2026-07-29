import { test, expect } from '@playwright/test';
import { Navigation } from '../page-models/navigation';
import { AccountPage } from '../page-models/account-page';

type TransactionEntry = {
  debit?: string;
  credit?: string;
  account?: string;
  payee?: string;
  notes?: string;
  category?: string;
};

test.describe('Transaction Management', () => {
  let navigation: Navigation;
  let accountPage: AccountPage;

  test.beforeEach(async ({ browser }) => {
    const page = await browser.newPage();
    navigation = new Navigation(page);

    await page.goto('/');
    await navigation.clickOnNoServer();

    // Create a test account
    accountPage = await navigation.createAccount({
      name: `Test Checking ${Date.now()}`,
      balance: 1000,
      offBudget: false,
    });
  });

  test.afterEach(async ({ page }) => {
    await page?.close();
  });

  test('TX-01: Add a simple expense transaction', async () => {
    const txn: TransactionEntry = {
      payee: 'Whole Foods',
      debit: '75.50',
      category: 'Groceries',
    };

    await accountPage.createSingleTransaction(txn);

    // Verify transaction appears
    const transaction = accountPage.getNthTransaction(0);
    await expect(transaction.payee).toHaveText('Whole Foods');
    await expect(transaction.debit).toHaveText('75.50');
    await expect(transaction.category).toHaveText('Groceries');

    // Verify balance updated
    const balanceTxn = accountPage.getNthTransaction(0);
    await expect(balanceTxn.balance).toHaveText('924.50');
  });

  test('TX-02: Add an income transaction', async () => {
    const txn: TransactionEntry = {
      payee: 'Salary Deposit',
      credit: '3000.00',
      category: 'Income',
    };

    await accountPage.createSingleTransaction(txn);

    const transaction = accountPage.getNthTransaction(0);
    await expect(transaction.payee).toHaveText('Salary Deposit');
    await expect(transaction.credit).toHaveText('3000.00');
    await expect(transaction.category).toHaveText('Income');

    const balanceTxn = accountPage.getNthTransaction(0);
    await expect(balanceTxn.balance).toHaveText('3,924.50');
  });

  test('TX-03: Add split transaction', async () => {
    const rootTxn: TransactionEntry = {
      payee: 'Target',
      debit: '120.00',
      category: 'split',
    };

    const splitTxns: TransactionEntry[] = [
      { payee: 'Groceries', debit: '80.00', category: 'Food' },
      { payee: 'Household', debit: '40.00', category: 'Supplies' },
    ];

    await accountPage.createSplitTransaction([rootTxn, ...splitTxns]);

    // Verify split transactions appear
    const parentTxn = accountPage.getNthTransaction(0);
    await expect(parentTxn.payee).toHaveText('Target');
    await expect(parentTxn.debit).toHaveText('120.00');

    const split1 = accountPage.getNthTransaction(1);
    await expect(split1.payee).toHaveText('Groceries');
    await expect(split1.debit).toHaveText('80.00');

    const split2 = accountPage.getNthTransaction(2);
    await expect(split2.payee).toHaveText('Household');
    await expect(split2.debit).toHaveText('40.00');
  });

  test('TX-04: Edit existing transaction', async () => {
    // First add a transaction
    await accountPage.createSingleTransaction({
      payee: 'Coffee Shop',
      debit: '5.00',
      category: 'Food',
    });

    // Get the transaction row
    const transaction = accountPage.getNthTransaction(0);

    // Edit the transaction - click debit cell
    await transaction.debit.click();
    const debitInput = transaction.debit.getByRole('textbox');
    await debitInput.selectText();
    await debitInput.pressSequentially('7.50');
    await accountPage.page.keyboard.press('Tab');

    // Save and verify
    const balanceAfter = accountPage.getNthTransaction(0);
    await expect(balanceAfter.balance).toHaveText('992.50'); // 1000 - 7.50
  });

  test('TX-05: Delete transaction', async () => {
    // Add a transaction to delete
    await accountPage.createSingleTransaction({
      payee: 'To Delete',
      debit: '10.00',
      category: 'Food',
    });

    // Verify it exists
    let transaction = accountPage.getNthTransaction(0);
    await expect(transaction.payee).toHaveText('To Delete');

    // Right-click and delete
    await accountPage.rightClickNthTransaction(0);
    await accountPage.page.getByRole('button', { name: 'Delete' }).click();

    // Confirm deletion in modal
    await accountPage.page.getByRole('button', { name: 'Confirm' }).click();

    // Verify transaction is gone (should show starting balance)
    transaction = accountPage.getNthTransaction(0);
    await expect(transaction.payee).toHaveText('Starting Balance');
  });

  test('TX-06: Reconcile account', async () => {
    // Add a few transactions
    await accountPage.createSingleTransaction({
      payee: 'Store A',
      debit: '50.00',
      category: 'Shopping',
    });
    await accountPage.createSingleTransaction({
      payee: 'Store B',
      debit: '30.00',
      category: 'Shopping',
    });

    // Open reconcile modal
    await accountPage.accountMenuButton.click();
    await accountPage.page.getByRole('button', { name: 'Reconcile' }).click();

    // Wait for reconcile modal
    const reconcileModal = accountPage.page.getByTestId('reconcile-modal');
    await reconcileModal.waitFor({ state: 'visible' });

    // Get current balance
    const balanceText = await accountPage.accountBalance.textContent();
    const balance = parseFloat(balanceText?.replace(/[$,]/g, '') || '0');

    // Enter statement balance
    await reconcileModal.getByLabel('Statement Balance').fill(balance.toFixed(2));

    // Check off all transactions
    const checkboxes = reconcileModal.getByRole('checkbox');
    const count = await checkboxes.count();
    for (let i = 0; i < count; i++) {
      await checkboxes.nth(i).check();
    }

    // Complete reconciliation
    await reconcileModal.getByRole('button', { name: 'Finish' }).click();

    // Verify reconciled badge
    await expect(accountPage.page.getByTestId('reconciled-badge')).toBeVisible({ timeout: 5000 });
  });
});