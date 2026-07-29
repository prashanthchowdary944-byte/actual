import { test, expect } from '@playwright/test';
import { Navigation } from '../page-models/navigation';
import { AccountPage } from '../page-models/account-page';
import { BudgetPage } from '../page-models/budget-page';

test.describe('Account Management', () => {
  let navigation: Navigation;

  test.beforeEach(async ({ page }) => {
    navigation = new Navigation(page);
    await page.goto('/');
  });

  test('AC-01: Create a local checking account', async ({ page }) => {
    const accountName = `Checking ${Date.now()}`;

    const accountPage = await navigation.createAccount({
      name: accountName,
      balance: 1000,
      offBudget: false,
    });

    // Verify account was created
    await expect(accountPage.accountName).toHaveText(accountName);
    await expect(accountPage.accountBalance).toContainText('1,000.00');
  });

  test('AC-02: Create an off-budget investment account', async ({ page }) => {
    const accountName = `Investments ${Date.now()}`;

    const accountPage = await navigation.createAccount({
      name: accountName,
      balance: 50000,
      offBudget: true,
    });

    await expect(accountPage.accountName).toHaveText(accountName);
    await expect(accountPage.accountBalance).toContainText('50,000.00');
  });

  test('AC-03: Verify account balance displays correctly', async ({ page }) => {
    const accountName = `Savings ${Date.now()}`;
    const balance = 2500.75;

    const accountPage = await navigation.createAccount({
      name: accountName,
      balance,
      offBudget: false,
    });

    const displayedBalance = await accountPage.accountBalance.textContent();
    expect(displayedBalance).toContain('2,500.75');
  });

  test('AC-04: Navigate to account from sidebar', async ({ page }) => {
    const accountName = `Test Nav ${Date.now()}`;

    await navigation.createAccount({
      name: accountName,
      balance: 1000,
      offBudget: false,
    });

    // Navigate back to accounts overview
    await navigation.goToBudgetPage();

    // Click on account in sidebar
    const accountPage = await navigation.goToAccountPage(accountName);

    await expect(accountPage.accountName).toHaveText(accountName);
  });
});