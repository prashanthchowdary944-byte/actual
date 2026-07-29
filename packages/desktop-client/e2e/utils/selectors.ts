// Centralized selector constants using data-testid attributes
// Source: grep -r "data-testid" packages/desktop-client/src --include="*.tsx"

export const SELECTORS = {
  // Sidebar
  sidebar: {
    root: '[data-testid="sidebar"]',
    addAccountButton: '[data-testid="add-account-button"]',
    budgetName: '[data-testid="budget-name"]',
    allAccountsBalance: '[data-testid="sidebar-all-accounts-balance"]',
    onBudgetBalance: '[data-testid="sidebar-on-budget-balance"]',
    offBudgetBalance: '[data-testid="sidebar-off-budget-balance"]',
    accountItem: (name: string) => `[data-testid="account-${name}"]`,
    accountName: '[data-testid="account-name"]',
    accountBalance: '[data-testid="account-balance"]',
  },

  // Add Account Modal
  addAccountModal: {
    modal: '[data-testid="add-account"], [data-testid="add-local-account"]',
    createLocalAccountButton: 'button:has-text("Create a local account")',
    nameInput: 'input[name="name"]',
    balanceInput: 'input[name="balance"]',
    offBudgetCheckbox: 'input[id="offbudget"]',
    createButton: 'button[type="submit"]:has-text("Create")',
    closeButton: '[data-testid="modal-close-button"]',
  },

  // Accounts Page
  accountPage: {
    header: '[data-testid="account-name"]',
    balance: '[data-testid="account-balance"]',
    newTransactionButton: 'button:has-text("New transaction")',
    reconcileButton: 'button:has-text("Reconcile")',
    closeAccountButton: 'button:has-text("Close account")',
    transactionTable: '[data-testid="transaction-table"]',
    transactionRow: '[data-testid="row"]',
  },

  // Transaction Form / Table
  transaction: {
    newTransactionRow: '[data-testid="new-transaction"]',
    payeeInput: '[data-testid="payee-field"] input, [data-testid="payee-field-new"] input',
    amountInput: '[data-testid="amount-input"], [data-testid="amount-input-text"]',
    categoryInput: '[data-testid="category-field"] input, [data-testid="category-field-new"] input',
    accountInput: '[data-testid="account-field"] input',
    dateInput: '[data-testid="date-field"] input',
    notesInput: '[data-testid="notes-field"] textarea',
    saveButton: '[data-testid="save-button"], button:has-text("Save")',
    cancelButton: 'button:has-text("Cancel")',
    splitButton: 'button:has-text("Split")',
    splitRow: '[data-testid="split-row"]',
    addSplitButton: 'button:has-text("Add split")',
    cellButton: '[data-testid="cell-button"]',
    row: '[data-testid="row"]',
    table: '[data-testid="transaction-table"]',
    error: '[data-testid="transaction-error"]',
  },

  // Budget Page
  budget: {
    page: '[data-testid="budget-page"]',
    groups: '[data-testid="budget-groups"]',
    table: '[data-testid="budget-table"]',
    groupRow: '[data-testid="category-group-row"]',
    categoryRow: '[data-testid="category-row"]',
    categoryName: '[data-testid="category-name"]',
    budgetedCell: '[data-testid="budgeted-cell"]',
    activityCell: '[data-testid="activity-cell"]',
    availableCell: '[data-testid="available-cell"]',
    addGroupButton: 'button:has-text("Add group")',
    addCategoryButton: 'button:has-text("Add category")',
    monthPicker: '[data-testid="month-select"]',
    incomeGroup: '[data-testid="income-group"]',
  },

  // Modals (generic)
  modals: {
    modal: '[role="dialog"]',
    header: '[data-testid="modal-header"]',
    closeButton: '[data-testid="modal-close-button"]',
    confirmButton: 'button:has-text("Confirm"), button:has-text("Yes"), button:has-text("Delete")',
    cancelButton: 'button:has-text("Cancel")',
  },

  // Command Bar / Global
  commandBar: {
    trigger: 'kbd:has-text("⌘"), kbd:has-text("Ctrl")',
    input: '[data-testid="command-bar-input"]',
    results: '[data-testid="command-bar-results"]',
  },
} as const;

export type Selectors = typeof SELECTORS;