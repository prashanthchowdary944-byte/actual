import { test, expect } from '@playwright/test';
import { Navigation } from '../page-models/navigation';
import { AccountPage } from '../page-models/account-page';
import { BudgetPage } from '../page-models/budget-page';

test.describe('Navigation & Core UI', () => {
  let navigation: Navigation;
  let accountPage: AccountPage;

  test.beforeEach(async ({ browser }) => {
    const page = await browser.newPage();
    navigation = new Navigation(page);

    await page.goto('/');
    await navigation.clickOnNoServer();

    // Create test account
    accountPage = await navigation.createAccount({
      name: `Nav Test ${Date.now()}`,
      balance: 1000,
      offBudget: false,
    });
  });

  test.afterEach(async ({ page }) => {
    await page?.close();
  });

  test('NAV-01: Budget month navigation', async ({ page }) => {
    const budgetPage = await navigation.goToBudgetPage();

    // Get current month
    const currentMonth = await budgetPage.getSelectedMonth();

    // Navigate to next month
    await budgetPage.goToNextMonth();
    const nextMonth = await budgetPage.getSelectedMonth();
    expect(nextMonth).not.toBe(currentMonth);

    // Navigate back using the selected month button dropdown
    await budgetPage.selectedMonthButton.click();
    await page.getByRole('menuitem', { name: currentMonth }).click();
    await budgetPage.waitFor();
    const prevMonth = await budgetPage.getSelectedMonth();
    expect(prevMonth).toBe(currentMonth);
  });

  test('NAV-02: Navigation between pages works', async ({ page }) => {
    // Go to budget
    const budgetPage = await navigation.goToBudgetPage();
    await expect(budgetPage.budgetTable).toBeVisible();

    // Go to reports
    const reportsPage = await navigation.goToReportsPage();
    await expect(reportsPage.page.getByTestId('reports-page')).toBeVisible();

    // Go to schedules
    const schedulesPage = await navigation.goToSchedulesPage();
    await expect(schedulesPage.page.getByTestId('schedules-page')).toBeVisible();

    // Go to rules
    const rulesPage = await navigation.goToRulesPage();
    await expect(rulesPage.page.getByTestId('rules-page')).toBeVisible();

    // Go to bank sync
    const bankSyncPage = await navigation.goToBankSyncPage();
    await expect(bankSyncPage.page.getByTestId('bank-sync-page')).toBeVisible();
  });

  test('NAV-03: Command palette opens with Cmd/Ctrl+K', async ({ page }) => {
    // Press Cmd+K (works for both Mac/Windows in Playwright)
    await page.keyboard.press('Meta+K');

    const commandPalette = page.getByTestId('command-palette');
    await expect(commandPalette).toBeVisible({ timeout: 5000 });

    // Verify search input
    await expect(commandPalette.getByRole('textbox')).toBeVisible();

    // Close with Escape
    await page.keyboard.press('Escape');
    await expect(commandPalette).not.toBeVisible();
  });

  test('NAV-04: Sidebar budget name click opens context menu', async ({ page }) => {
    const budgetName = page.getByTestId('budget-name');
    await expect(budgetName).toBeVisible();

    await budgetName.click({ button: 'right' });

    const menu = page.getByRole('menu');
    await expect(menu).toBeVisible();
    await expect(menu.getByRole('button', { name: 'Rename' })).toBeVisible();
  });
});