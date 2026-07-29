# Actual Budget - E2E Test Suite

This repository contains a comprehensive Playwright E2E test suite for the Actual Budget personal finance application, plus Cloud Build configuration for automated deployment and testing on Google Cloud Run.

## Project Structure

```
actual/
├── TEST_PLAN.md              # Test plan with 19 test cases
├── AI_AGENT_PROMPTS.md       # AI agent interaction logs
├── cloudbuild.yaml           # Cloud Build CI/CD pipeline
├── packages/desktop-client/
│   ├── e2e/
│   │   ├── fixtures/
│   │   │   └── test-fixtures.ts       # Test data generators
│   │   ├── pages/
│   │   │   ├── SidebarPage.ts         # Sidebar interactions
│   │   │   ├── AddAccountModal.ts     # Add account modal
│   │   │   ├── AccountPage.ts         # Account detail page
│   │   │   ├── BudgetPage.ts          # Budget page
│   │   │   └── TransactionForm.ts     # Transaction form
│   │   ├── specs/
│   │   │   ├── accounts.spec.ts       # AC-01 through AC-04
│   │   │   ├── transactions.spec.ts   # TX-01 through TX-06
│   │   │   ├── budget.spec.ts         # BG-01 through BG-05
│   │   │   └── navigation.spec.ts     # NAV-01 through NAV-04
│   │   ├── utils/
│   │   │   └── selectors.ts           # Centralized data-testid selectors
│   │   └── playwright.config.ts       # Existing Playwright config
```

## Test Coverage

| Feature | Tests | Priority |
|---------|-------|----------|
| Account Management | 4 | P0-P1 |
| Transaction Management | 6 | P0-P1 |
| Budget Management | 5 | P0-P1 |
| Navigation & Core UI | 4 | P0-P1 |
| **Total** | **19** | |

## Running Tests Locally

### Prerequisites
- Node.js 22+
- Yarn 4+
- Playwright Chromium

### Quick Start

```bash
# 1. Install dependencies
cd actual
yarn install

# 2. Install Playwright browsers
cd packages/desktop-client
npx playwright install --with-deps chromium

# 3. Run tests against dev server (starts automatically)
yarn e2e

# 4. Run tests against production build
yarn build:browser
E2E_USE_BUILD=true yarn e2e

# 5. Run with headed browser for debugging
yarn e2e:headed

# 6. Debug mode (step through)
yarn e2e:debug
```

### Run Specific Test Suite

```bash
# Run only account tests
npx playwright test e2e/specs/accounts.spec.ts

# Run only budget tests
npx playwright test e2e/specs/budget.spec.ts

# Run with specific browser
npx playwright test --browser=chromium
```

## Cloud Build & Cloud Run Deployment

### Prerequisites
- GCP Project with billing enabled
- Artifact Registry repository created
- Cloud Build API enabled
- Cloud Run API enabled

### Setup Artifact Registry

```bash
# Create repository (run once)
gcloud artifacts repositories create actual-e2e-repo \
  --repository-format=docker \
  --location=us-central1 \
  --description="Actual Budget E2E Docker images"
```

### Trigger Build

```bash
# Submit build with Cloud Build
gcloud builds submit --config=cloudbuild.yaml \
  --project=YOUR_PROJECT_ID \
  --region=us-central1
```

### Manual Deployment (Alternative)

```bash
# Build and push image
gcloud builds submit --tag us-central1-docker.pkg.dev/PROJECT_ID/actual-e2e-repo/actual-e2e .

# Deploy to Cloud Run
gcloud run deploy actual-e2e-test \
  --image=us-central1-docker.pkg.dev/PROJECT_ID/actual-e2e-repo/actual-e2e:latest \
  --region=us-central1 \
  --platform=managed \
  --allow-unauthenticated \
  --port=5006 \
  --memory=2Gi \
  --cpu=2
```

### Verify Deployment

After deployment, the Cloud Run service URL will be available at:
```
https://actual-e2e-test-XXXXX-uc.a.run.app
```

Run tests against deployed service:
```bash
export E2E_START_URL=https://actual-e2e-test-XXXXX-uc.a.run.app
cd packages/desktop-client
npx playwright test --browser=chromium
```

## Test Artifacts

Test results are uploaded to Cloud Storage bucket `${PROJECT_ID}-e2e-artifacts` with build ID:

```
gs://PROJECT_ID-e2e-artifacts/BUILD_ID/
├── junit.xml              # JUnit test results
├── test-results/          # Playwright test results
│   ├── *.png              # Screenshots on failure
│   └── *.zip              # Traces on failure
└── playwright-report/     # HTML report
```

## Selectors Strategy

All tests use `data-testid` attributes for stable, maintainable selectors:

```typescript
// Centralized in e2e/utils/selectors.ts
export const SELECTORS = {
  sidebar: {
    root: '[data-testid="sidebar"]',
    addAccountButton: '[data-testid="add-account-button"]',
    budgetName: '[data-testid="budget-name"]',
    // ...
  },
  // ...
};
```

## Key Design Decisions

1. **Test Isolation**: Each test gets a fresh browser context (no shared state)
2. **Page Object Model**: Reusable page objects encapsulate UI interactions
3. **Data-testid Only**: No CSS selectors, no text-based locators (except buttons)
4. **Parallel Execution**: Tests run in parallel by default via Playwright
5. **Trace on Failure**: Automatic trace capture for debugging CI failures

## CI/CD Pipeline (cloudbuild.yaml)

1. **Build** - Multi-stage Docker build using `sync-server.Dockerfile`
2. **Push** - Image pushed to Artifact Registry
3. **Deploy** - Cloud Run deployment with unauthenticated access
4. **Health Check** - Wait for `/info` endpoint to respond
5. **Test** - Playwright tests run against deployed URL
6. **Artifacts** - Results uploaded to Cloud Storage

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `E2E_START_URL` | Base URL for tests | `http://localhost:3001` |
| `E2E_PORT` | Dev server port | `3001` |
| `E2E_WORKERS` | Parallel workers | `4` (CI) / auto (local) |
| `CI` | Enable CI reporters | `false` |

## Troubleshooting

### Tests Timeout on First Run
Increase timeout in `playwright.config.ts`:
```typescript
timeout: 120000, // 2 minutes for first run
```

### Dev Server Port Conflicts
```bash
E2E_PORT=3002 yarn e2e
```

### Cloud Run Cold Start Issues
Tests include `--retry=30 --retry-delay=10` in health check step.

### Missing data-testid Attributes
Add `data-testid` to React components:
```tsx
<div data-testid="my-component">...</div>
```

## Contributing

1. Add new tests in `e2e/specs/`
2. Add page objects in `e2e/pages/`
3. Add selectors to `e2e/utils/selectors.ts`
4. Run locally: `yarn e2e`
5. Commit to `test/playwright-e2e` branch

## License

MIT - Same as Actual Budget upstream