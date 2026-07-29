# Actual Budget E2E Test Plan

## Overview
This test plan covers end-to-end testing for the Actual Budget personal finance application using Playwright. The tests focus on the core user journeys that define the value proposition of the application.

## Scope
**In Scope:**
- Account creation (local accounts, off-budget accounts)
- Transaction entry and management
- Budget creation and category management
- Navigation and core UI flows

**Out of Scope:**
- Bank sync / external integrations (requires credentials)
- Mobile-specific responsive tests (covered in separate VRT suite)
- Electron desktop app features
- Sync server authentication flows
- Admin/Enterprise features

## Test Environments
| Environment | URL | Purpose |
|------------|-----|---------|
| Local Dev | http://localhost:3001 | Local development testing |
| Cloud Run Staging | https://actual-e2e-test-xxx.run.app | CI/CD verification |
| Cloud Run Production | (TBD) | Production smoke tests |

---

## Test Cases

### Feature 1: Account Management

| ID | Test Case | Priority | Preconditions | Test Steps | Expected Result |
|----|-----------|----------|---------------|------------|-----------------|
| AC-01 | Create a local checking account | P0 | Fresh install, no accounts | 1. Click "Add account" in sidebar<br>2. Select "Create Local Account"<br>3. Enter name "Checking"<br>4. Set balance to 1000<br>5. Click Create | Account appears in sidebar with $1,000.00 balance |
| AC-02 | Create an off-budget investment account | P1 | At least one budget account exists | 1. Click "Add account"<br>2. Select "Create Local Account"<br>3. Enter name "Investments"<br>4. Check "Off budget"<br>4. Set balance 50000<br>5. Click Create | Account appears in "Off-budget" section, excluded from budget totals |
| AC-03 | Edit account name and balance | P1 | Account "Checking" exists | 1. Click account in sidebar<br>2. Click edit button<br>3. Change name to "Main Checking"<br>4. Save | Account renamed, balance preserved |
| AC-04 | Close an account | P2 | Account "Savings" exists with $0 balance | 1. Navigate to account<br>2. Click close account<br>3. Confirm | Account moves to closed section, hidden by default |

### Feature 2: Transaction Management

| ID | Test Case | Priority | Preconditions | Test Steps | Expected Result |
|----|-----------|----------|---------------|------------|-----------------|
| TX-01 | Add a simple expense transaction | P0 | Account "Checking" with $1000 | 1. Navigate to account<br>2. Click "New transaction"<br>3. Enter payee "Groceries"<br>4. Enter amount -50.25<br>5. Select category "Food"<br>6. Save | Transaction appears in list, balance updates to $949.75 |
| TX-02 | Add income transaction | P0 | Account "Checking" | 1. New transaction<br>2. Payee "Salary"<br>3. Amount +3000<br>4. Category "Income"<br>5. Save | Balance increases, transaction marked as income |
| TX-03 | Add split transaction | P1 | Account with categories | 1. New transaction<br>2. Payee "Target"<br>3. Amount -120<br>4. Click "Split"<br>5. Add split 1: "Groceries" -80<br>6. Add split 2: "Household" -40<br>7. Save | Single transaction with two splits, category totals update |
| TX-04 | Edit existing transaction | P1 | Transaction "Groceries -50.25" exists | 1. Click transaction<br>2. Change amount to -75<br>3. Save | Balance updates, transaction reflects new amount |
| TX-05 | Delete transaction | P1 | Transaction exists | 1. Click transaction<br>2. Click delete<br>3. Confirm | Transaction removed, balance recalculated |
| TX-06 | Reconcile account | P2 | Account with 5+ transactions | 1. Click reconcile<br>2. Enter statement balance<br>3. Check off matching transactions<br>4. Complete reconciliation | Reconciliation complete, cleared status shows |

### Feature 3: Budget Management

| ID | Test Case | Priority | Preconditions | Test Steps | Expected Result |
|----|-----------|----------|---------------|------------|-----------------|
| BG-01 | Create budget category group | P0 | Fresh budget | 1. Navigate to Budget page<br>2. Click "Add group"<br>3. Name "Monthly Expenses"<br>4. Save | Group appears in budget sidebar |
| BG-02 | Create expense category with monthly amount | P0 | Group "Monthly Expenses" | 1. Click group menu → "Add category"<br>2. Name "Groceries"<br>3. Set monthly budget 400<br>4. Save | Category appears with $400 budget column |
| BG-03 | Create income category | P1 | Budget page | 1. Click "Add group" → "Income"<br>2. Add category "Salary"<br>3. Set monthly 3000<br>4. Save | Income group shows, available to budget updates |
| BG-04 | Budget carries over to next month | P1 | Category with $400 budget, $350 spent | 1. Switch to next month<br>2. Check category | Available shows $50 carryover + $400 = $450 |
| BG-05 | Overspending shows red indicator | P1 | Category budget $100, spent $150 | 1. View budget page | Category shows red -$50, warning indicator |

### Feature 4: Navigation & Core UI

| ID | Test Case | Priority | Preconditions | Test Steps | Expected Result |
|----|-----------|----------|---------------|------------|-----------------|
| NAV-01 | Sidebar toggles correctly | P0 | Any page | 1. Click sidebar toggle<br>2. Click again | Sidebar collapses/expands |
| NAV-02 | Switch between budget months | P0 | Multi-month data | 1. Click month picker<br>2. Select previous month | Budget view updates to selected month |
| NAV-03 | Command palette opens | P1 | Any page | 1. Press Cmd/Ctrl+K | Command palette appears with actions |

---

## Test Data Requirements
| Test | Required Setup |
|------|----------------|
| AC-01..04 | Fresh database (handled by test isolation) |
| TX-01..06 | Account with known balance |
| BG-01..05 | Fresh budget file |
| NAV-01..03 | Any state |

**Test Isolation Strategy:** Each test runs in a fresh browser context with a fresh database (using Actual's in-memory/test database mode).

---

## Playwright Test Structure
```
packages/desktop-client/e2e/
├── fixtures/
│   └── test-fixtures.ts       # Custom fixtures for fresh DB per test
├── pages/
│   ├── SidebarPage.ts         # Sidebar interactions
│   ├── AccountsPage.ts        # Account list/detail
│   ├── TransactionsPage.ts    # Transaction table/actions
│   ├── BudgetPage.ts          # Budget grid
│   └── Modals.ts              # Modal interactions
├── specs/
│   ├── accounts.spec.ts       # AC-01 through AC-04
│   ├── transactions.spec.ts   # TX-01 through TX-06
│   ├── budget.spec.ts         # BG-01 through BG-05
│   └── navigation.spec.ts     # NAV-01 through NAV-03
├── utils/
│   ├── test-data.ts           # Test data generators
│   └── selectors.ts           # Stable selector constants
└── playwright.config.ts       # Already exists
```

---

## Execution Strategy

### Local Development
```bash
cd packages/desktop-client
yarn e2e                    # Runs against dev server
yarn e2e:headed             # With browser visible
yarn e2e:debug              # Step-through debugging
```

### CI/CD (Cloud Build → Cloud Run)
1. Build Docker image with test dependencies
2. Start Actual server in background
3. Run Playwright tests against Cloud Run URL
4. Upload test results (JUnit XML) and traces to Cloud Storage
5. Fail build on test failures

---

## Risk Assessment

| Risk | Impact | Likelihood | Mitigation |
|------|--------|------------|------------|
| Flaky tests due to async rendering | High | Medium | Use data-testid, web-first assertions, increase timeouts |
| Database state leakage | High | Low | Fresh context per test, cleanup in afterEach |
| Cloud Run cold start timeout | Medium | Medium | Pre-warm service, increase webServer timeout |
| i18n text changes breaking selectors | Medium | Low | Use data-testid exclusively, avoid text selectors |

---

## Success Criteria
- [ ] All P0 tests pass consistently (3 runs in a row)
- [ ] Test suite completes in < 5 minutes
- [ ] Zero flaky tests over 10 consecutive runs
- [ ] Cloud Run deployment verified with test artifacts
- [ ] Test Plan and AI Agent Prompts documentation delivered

---

## Deliverables Checklist
- [x] This Test Plan (`TEST_PLAN.md`)
- [ ] AI Agent Interaction Logs (`AI_AGENT_PROMPTS.md`)
- [ ] Playwright Test Suite (`packages/desktop-client/e2e/`)
- [ ] Cloud Build Config (`cloudbuild.yaml`)
- [ ] README with run instructions