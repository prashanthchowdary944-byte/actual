import { test, expect } from '@playwright/test';
import { Navigation } from '../page-models/navigation';
import { AccountPage } from '../page-models/account-page';
import { BudgetPage } from '../page-models/budget-page';

test.describe('Budget Management', () => {
  let navigation: Navigation;
  let accountPage: AccountPage;
  let budgetPage: BudgetPage;

  test.beforeEach(async ({ browser }) => {
    const page = await browser.newPage();
    navigation = new Navigation(page);

    await page.goto('/');
    await navigation.clickOnNoServer();

    // Create a test account with budget money
    accountPage = await navigation.createAccount({
      name: `Budget Account ${Date.now()}`,
      balance: 5000,
      offBudget: false,
    });

    // Navigate to budget page
    budgetPage = await navigation.goToBudgetPage();
  });

  test.afterEach(async ({ page }) => {
    await page?.close();
  });

  test('BG-01: Create budget category group', async () => {
    const groupName = `Essentials ${Date.now()}`;

    // Right-click on budget area to add group
    await budgetPage.page.getByTestId('budget-table').click({ button: 'right' });
    await budgetPage.page.getByRole('menuitem', { name: 'Add group' }).click();

    // Fill group form
    const groupModal = budgetPage.page.getByTestId('budget-group-modal');
    await groupModal.waitFor({ state: 'visible' });

    await groupModal.getByLabel('Name').fill(groupName);
    await groupModal.getByRole('button', { name: 'Create', exact: true }).click();

    // Verify group appears
    await expect(budgetPage.budgetTable.getByTestId('category-group-row').filter({ hasText: groupName })).toBeVisible({ timeout: 5000 });
  });

  test('BG-02: Create expense category with monthly budget', async () => {
    // First create a group
    const groupName = `Living Expenses ${Date.now()}`;
    await budgetPage.page.getByTestId('budget-table').click({ button: 'right' });
    await budgetPage.page.getByRole('menuitem', { name: 'Add group' }).click();

    const groupModal = budgetPage.page.getByTestId('budget-group-modal');
    await groupModal.waitFor({ state: 'visible' });
    await groupModal.getByLabel('Name').fill(groupName);
    await groupModal.getByRole('button', { name: 'Create', exact: true }).click();

    // Wait for group to appear
    const groupRow = budgetPage.budgetTable.getByTestId('category-group-row').filter({ hasText: groupName });
    await expect(groupRow).toBeVisible({ timeout: 5000 });

    // Click add category in the group
    await groupRow.getByRole('button', { name: 'Add category' }).click();

    const catName = `Groceries ${Date.now()}`;
    const catModal = budgetPage.page.getByTestId('category-modal');
    await catModal.waitFor({ state: 'visible' });

    await catModal.getByLabel('Name').fill(catName);
    await catModal.getByLabel('Budgeted').fill('400');
    await catModal.getByRole('button', { name: 'Create', exact: true }).click();

    // Verify category appears with budget
    await expect(budgetPage.budgetTable.getByTestId('row').filter({ hasText: catName })).toBeVisible({ timeout: 5000 });
    await expect(budgetPage.budgetTable.getByTestId('row').filter({ hasText: catName }).getByTestId('budget')).toContainText('400');
  });

  test('BG-03: Create income category', async () => {
    // Create income group
    const groupName = `Income ${Date.now()}`;
    await budgetPage.page.getByTestId('budget-table').click({ button: 'right' });
    await budgetPage.page.getByRole('menuitem', { name: 'Add group' }).click();

    const groupModal = budgetPage.page.getByTestId('budget-group-modal');
    await groupModal.waitFor({ state: 'visible' });
    await groupModal.getByLabel('Name').fill(groupName);
    await groupModal.getByLabel('Type').selectOption('income');
    await groupModal.getByRole('button', { name: 'Create', exact: true }).click();

    const groupRow = budgetPage.budgetTable.getByTestId('category-group-row').filter({ hasText: groupName });
    await expect(groupRow).toBeVisible({ timeout: 5000 });

    // Add income category
    await groupRow.getByRole('button', { name: 'Add category' }).click();

    const catName = `Salary ${Date.now()}`;
    const catModal = budgetPage.page.getByTestId('category-modal');
    await catModal.waitFor({ state: 'visible' });

    await catModal.getByLabel('Name').fill(catName);
    await catModal.getByLabel('Budgeted').fill('5000');
    await catModal.getByRole('button', { name: 'Create', exact: true }).click();

    // Verify income category appears and available to budget updates
    await expect(budgetPage.budgetTable.getByTestId('row').filter({ hasText: catName })).toBeVisible({ timeout: 5000 });
    await expect(budgetPage.page.getByTestId('available-to-budget')).toContainText('5,000');
  });

  test('BG-04: Budget carries over to next month', async () => {
    // Create category with budget
    const groupName = `Monthly ${Date.now()}`;
    await budgetPage.page.getByTestId('budget-table').click({ button: 'right' });
    await budgetPage.page.getByRole('menuitem', { name: 'Add group' }).click();

    const groupModal = budgetPage.page.getByTestId('budget-group-modal');
    await groupModal.waitFor({ state: 'visible' });
    await groupModal.getByLabel('Name').fill(groupName);
    await groupModal.getByRole('button', { name: 'Create', exact: true }).click();

    const groupRow = budgetPage.budgetTable.getByTestId('category-group-row').filter({ hasText: groupName });
    await expect(groupRow).toBeVisible({ timeout: 5000 });

    const catName = `Transport ${Date.now()}`;
    await groupRow.getByRole('button', { name: 'Add category' }).click();

    const catModal = budgetPage.page.getByTestId('category-modal');
    await catModal.waitFor({ state: 'visible' });
    await catModal.getByLabel('Name').fill(catName);
    await catModal.getByLabel('Budgeted').fill('200');
    await catModal.getByRole('button', { name: 'Create', exact: true }).click();

    await expect(budgetPage.budgetTable.getByTestId('row').filter({ hasText: catName })).toBeVisible({ timeout: 5000 });

    // Navigate to next month
    await budgetPage.nextMonthButton.click();
    await budgetPage.waitFor();

    // Check that available shows the carried over budget (should be 200)
    const availableCell = budgetPage.budgetTable.getByTestId('row').filter({ hasText: catName }).getByTestId('available');
    await expect(availableCell).toContainText('200');
  });

  test('BG-05: Overspending shows red indicator', async () => {
    // Create category with small budget
    const groupName = `Test Overspend ${Date.now()}`;
    await budgetPage.page.getByTestId('budget-table').click({ button: 'right' });
    await budgetPage.page.getByRole('menuitem', { name: 'Add group' }).click();

    const groupModal = budgetPage.page.getByTestId('budget-group-modal');
    await groupModal.waitFor({ state: 'visible' });
    await groupModal.getByLabel('Name').fill(groupName);
    await groupModal.getByRole('button', { name: 'Create', exact: true }).click();

    const groupRow = budgetPage.budgetTable.getByTestId('category-group-row').filter({ hasText: groupName });
    await expect(groupRow).toBeVisible({ timeout: 5000 });

    const catName = `Dining Out ${Date.now()}`;
    await groupRow.getByRole('button', { name: 'Add category' }).click();

    const catModal = budgetPage.page.getByTestId('category-modal');
    await catModal.waitFor({ state: 'visible' });
    await catModal.getByLabel('Name').fill(catName);
    await catModal.getByLabel('Budgeted').fill('50');
    await catModal.getByRole('button', { name: 'Create', exact: true }).click();

    await expect(budgetPage.budgetTable.getByTestId('row').filter({ hasText: catName })).toBeVisible({ timeout: 5000 });

    // Add transaction that overspends via account page
    await navigation.goToAccountPage(accountPage.accountName.textContent() || '');

    await accountPage.createSingleTransaction({
      payee: 'Fancy Restaurant',
      debit: '75.00',
      category: catName,
    });

    // Go back to budget
    budgetPage = await navigation.goToBudgetPage();

    // Check for overspending indicator (negative available in red)
    const availableCell = budgetPage.budgetTable.getByTestId('row').filter({ hasText: catName }).getByTestId('available');
    await expect(availableCell).toContainText('-25');
    // Check for negative/overspent styling
    await expect(availableCell).toHaveClass(/negative|overspent|red/);
  });
});