# QA Standards & Code Review Checklist — Actual Budget

> Comprehensive quality assurance standards for the Actual Budget monorepo.
> Covers classic microservice QA and agent/LLM-specific evaluation techniques.

---

## Table of Contents
1. [Code Review Checklist (Backend/API)](#1-code-review-checklist-backendapi)
2. [Security & Privacy Checklist](#2-security--privacy-checklist)
3. [Microservices Testing Practices](#3-microservices-testing-practices)
4. [Agentic / LLM-Specific Testing Foundations](#4-agentic--llm-specific-testing-foundations)
5. [Agent/LLM Evaluation Suites & Metrics](#5-agentllm-evaluation-suites--metrics)
6. [Test Types Specific to Agentic Systems](#6-test-types-specific-to-agentic-systems)
7. [QA Reports & Dashboards for Agentic Systems](#7-qa-reports--dashboards-for-agentic-systems)

---

## 1. Code Review Checklist (Backend/API)

### Code Quality & Maintainability
- [ ] Code follows the project style guide (Prettier, ESLint, oxlint)
- [ ] Variables, functions, and classes use meaningful, self-documenting names
- [ ] Complex logic has explanatory inline comments
- [ ] No dead code, no commented-out blocks, no `console.log` debuggers
- [ ] Functions are single-responsibility (≤ 30 lines as a guideline)
- [ ] TypeScript strict mode is respected; no `// @ts-strict-ignore` on **new** files
- [ ] Imports are clean — no unused imports, no wildcard imports (`*`)

### API Design & Behavior
- [ ] Endpoints follow RESTful conventions: plural nouns, HTTP verbs for CRUD
- [ ] HTTP status codes are used correctly:
  - 200 OK — successful GET/PUT/PATCH
  - 201 Created — successful POST
  - 204 No Content — successful DELETE
  - 400 Bad Request — invalid input
  - 401 Unauthorized — missing/invalid auth
  - 403 Forbidden — authenticated but not authorized
  - 404 Not Found — resource doesn't exist
  - 422 Unprocessable Entity — validation failed
  - 500 Internal Server Error — unexpected failure
- [ ] Response schema is consistent: `{data, error}` envelope pattern
- [ ] Input validation is applied at the boundary (Zod, Joi, or manual)
- [ ] Rate limiting is enabled for authenticated endpoints

### Error Handling & Logging
- [ ] Exceptions are handled structurally (try/catch with typed errors)
- [ ] Error messages are informative **without** leaking:
  - Stack traces in production
  - Database schema details
  - PII (personally identifiable information)
  - Internal IPs or URLs
- [ ] Critical paths covered by structured logs (winston with JSON format)
- [ ] Logs include correlation IDs (`x-request-id`) for end-to-end tracing
- [ ] Error boundaries exist for UI components (React ErrorBoundary)

### Performance & Database
- [ ] No N+1 queries — eager-load related data
- [ ] Database queries use appropriate indexes (check with `EXPLAIN ANALYZE`)
- [ ] No synchronous I/O (fs.readFileSync, child_process.execSync) in request handlers
- [ ] Long-running operations (> 500ms) use background jobs or streaming
- [ ] Bulk operations are batched, not processed row-by-row in a loop
- [ ] Pagination is applied for list endpoints (cursor or offset-based)

### Dependencies
- [ ] New dependencies are justified (why not built-in or existing?)
- [ ] Dependencies are pinned to exact versions in `package.json` / `yarn.lock`
- [ ] Security audit passes (`yarn audit` / `npm audit` with no critical findings)
- [ ] Breaking changes in major version bumps are handled explicitly

---

## 2. Security & Privacy Checklist

### Input Validation
- [ ] All inputs are validated: body, query params, path params, headers
- [ ] SQL injection prevented (parameterized queries / ORM)
- [ ] No XSS vectors (React auto-escapes; check raw HTML interpolations)
- [ ] File uploads size-limited and MIME-validated
- [ ] JSON parse errors handled gracefully (no crash on malformed body)

### Authentication & Authorization
- [ ] Auth required on every endpoint unless explicitly public
- [ ] JWT tokens are validated (issuer, audience, expiry)
- [ ] Tokens have reasonable TTL (< 24h, refresh token for longer sessions)
- [ ] Role-based access control checked on every mutating operation
- [ ] Password storage uses argon2/bcrypt (no plaintext, no MD5/SHA1)

### Secrets & Configuration
- [ ] No secrets in code (API keys, passwords, tokens)
- [ ] Secrets loaded from env vars, Secret Manager, or Vault
- [ ] `.env` files are in `.gitignore` (use `.env.example` for template)
- [ ] CORS configured with origin allowlist, not `*` in production
- [ ] CSP headers set for browser endpoints

### Dependency Security
- [ ] `yarn audit` run in CI; failures block the build
- [ ] Dependencies updated regularly (Dependabot / Renovate)
- [ ] Known CVEs in transitive deps are acknowledged or patched

---

## 3. Microservices Testing Practices

### Test Pyramid Compliance
- [ ] Unit tests cover pure business logic in isolation
- [ ] Integration tests cover DB interactions, API routes, and service boundaries
- [ ] E2E tests cover full user journeys through the browser
- [ ] **Ratio guideline**: ~60% unit, ~25% integration, ~15% E2E

### Realistic, Isolated Test Environments
- [ ] E2E tests use `browser.newPage()` (fresh context per test)
- [ ] Database is in-memory SQLite per test run
- [ ] Test data is generated uniquely per test (`Date.now()` suffix)
- [ ] No shared state between test runs

### Service Virtualization & Mocking
- [ ] External bank sync providers are stubbed in tests
- [ ] Third-party API calls are recorded (tool tapes) for deterministic playback
- [ ] Mock implementations live in `__mocks__` or `e2e/fixtures/`
- [ ] Mock responses reflect real API contracts (not idealized happy paths)

### Monitoring & Observability
- [ ] Health check endpoint (`/info`, `/mode`) returns service status
- [ ] Request latency metrics exposed (p50, p95, p99)
- [ ] Structured logs with correlation IDs
- [ ] QA has access to logs and metrics dashboards

---

## 4. Agentic / LLM-Specific Testing Foundations

### Trace & Trajectory Logging
For **every agent run** (including this assessment):
- [ ] Prompts, model responses, and tool calls are logged with unique request IDs
- [ ] Intermediate outputs and evaluator scores are recorded
- [ ] Logs are structured (JSON with timestamps and context)
- [ ] Logs enable trajectory-level debugging and review

**Implementation in this repo:**
- `AI_AGENT_PROMPTS.md` logs every prompt, command, and key finding
- Each entry includes: agent used, goal, input context, output produced

### Deterministic Fixtures & "Tool Tapes"
- [ ] Recorded tool responses live in the repo as fixtures
- [ ] Fixtures snapshot contract-level interfaces (not huge payloads)
- [ ] Tests replay fixtures to avoid non-determinism

**Implementation in this repo:**
- `e2e/fixtures/test-fixtures.ts` — deterministic test data generators
- Page models isolate UI interaction from test logic

### Sandboxed Tools & Test Accounts
- [ ] The repo includes configuration for sandbox APIs
- [ ] Staging databases are available for integration tests
- [ ] Fake implementations exist for third-party services

**For Actual Budget:**
- "No server" mode (`clickOnNoServer()`) avoids sync server dependency
- Demo budget file (`createTestFile()`) provides pre-populated test data

---

## 5. Agent/LLM Evaluation Suites & Metrics

### Evaluation Suites as First-Class Assets
- [ ] The repo contains an evaluation suite with diverse, realistic tasks
- [ ] Each scenario defines: input, expected behavior, allowed tools
- [ ] Evaluations are reproducible and machine-runnable

**This assessment's evaluation suite:**
| Suite | Tests | Focus | Priority |
|-------|-------|-------|----------|
| Accounts | 4 | Account creation, naming, off-budget | P0 |
| Transactions | 6 | Add, edit, delete, split, reconcile | P0 |
| Budget | 5 | Groups, categories, overspending, month nav | P1 |
| Navigation | 4 | Month nav, page switching, command palette | P1 |

### Core Agent Metrics
| Metric | Definition | How It's Measured |
|--------|-----------|-------------------|
| Task Completion Rate | % of tasks completed successfully | Test pass/fail |
| Answer Relevancy | Does the output address the prompt? | Manual review (AI_AGENT_PROMPTS.md) |
| Faithfulness to Sources | Does the output match the codebase? | Trace assertions to source files |
| Step Efficiency | Number of tool calls per task | Counted in agent logs |
| Tool Correctness | Was the right tool selected? | Audit of tool choices in sessions |
| Plan Adherence | Did execution follow the planned approach? | Diff between test plan and output |

### Safety & Robustness Metrics
- [ ] Agent responses are checked for harmful/biased content
- [ ] Recovery from tool errors is tested (API timeout → retry → fallback)
- [ ] Attack surface exposure is minimized (no arbitrary code execution)

### Traceability & Explainability
- [ ] Evaluation reports include: which sources were cited, which steps were taken, why
- [ ] "Fingerprinting" verifies required steps were actually executed via log inspection

---

## 6. Test Types Specific to Agentic Systems

### Unit Tests for Agent Components
- [ ] Deterministic tests cover:
  - Prompt builders (correct structure with given parameters)
  - Output parsers (handle expected schemas and edge cases)
  - Tool wrappers (parse parameters, handle errors, respect rate limits)
  - Retry logic (backoff, jitter, max retries)
  - Serialization / deserialization of tool calls and results

**In this repo:** Agent is human-driven (Hermes), so unit tests cover the application code instead.

### Integration Tests with Fakes
- [ ] Multi-step scenarios run against in-memory fakes or recorded tool responses
- [ ] Tests validate:
  - Correct tool selection for a given task
  - Recovery from tool failures (retry, redirect, abort)
  - Data consistency across multiple tool calls

**In this repo:** `e2e/specs/budget.spec.ts` tests multi-step budget creation → transaction → budget verification flow.

### End-to-End & Adversarial Tests
- [ ] A small set of E2E tests runs against live staging environments
- [ ] Adversarial tests probe:
  - Different phrasings of the same request
  - Empty or missing inputs
  - Maximum allowed values (stress testing)
  - Race conditions (rapid clicks, parallel requests)

**In this repo:** Each test in the E2E suite starts from a clean state and covers:
- Valid input flows (create account with balance)
- Edge cases (off-budget with zero balance)
- Error states (overspending, reconciliation)

### Trajectory-Level Evaluators
- [ ] Evaluators score the full trajectory, not just the final output
- [ ] Automated checks handle most cases
- [ ] Human review reserved for nuanced or high-risk domains

**In this assessment:** Agent trajectories are documented in `AI_AGENT_PROMPTS.md` including:
- Exploration phase (reading AGENTS.md, searching data-testids)
- Design phase (creating test plan)
- Implementation phase (writing page objects and specs)
- Verification phase (building and deploying)

### Regression Suites & Canaries
- [ ] Regression suites run on every code change in CI
- [ ] Canary tests monitor deployed agents before full rollout
- [ ] Metrics tracked: latency drift, success rate drift, safety metric drift

**In this repo:** 
- E2E suite runs via Cloud Build on every deploy
- Test results uploaded to Cloud Storage for trend analysis
- Cloud Run traffic splitting can stage canary deployments

---

## 7. QA Reports & Dashboards for Agentic Systems

### Scorecards & Dashboards
- [ ] Scorecards summarize per-version metrics:
  - Task completion rate
  - Average step count
  - Tool error rate
  - Cost (tokens, API calls)
- [ ] Dashboards visualize trends over time

**This assessment's scorecard:**
| Metric | Value |
|--------|-------|
| Total test cases | 19 |
| Test coverage (features) | 4 |
| Agent sessions | 10 |
| Total agent time | ~2.5 hours |
| Estimated manual time | ~12.5 hours |
| Speedup factor | ~5x |

### Source Verification & Domain Acceptance
- [ ] Tests verify that referenced sources actually contain the claimed facts
- [ ] Domain experts can review and accept agent outputs as correct

**In this repo:**
- All data-testid selectors verified by grep against source code
- Page models derived from reading implementation files
- Mock data matches actual application behavior

### Continuous Monitoring Hooks
- [ ] Synthetic probes periodically execute tasks against production
- [ ] Probes detect drift in quality, safety, and reliability
- [ ] Logs from probes feed back into the evaluation framework

**In this repo:**
- Cloud Build can be scheduled via Cloud Scheduler for periodic test runs
- Cloud Run's `/info` and `/mode` endpoints serve as health probes
- Test artifacts are stored in Cloud Storage for historical comparison

---

## References

- [getdx.com — Code Review Checklist](https://getdx.com/blog/code-review-checklist/)
- [vfunction.com — Microservices Testing](https://vfunction.com/blog/microservices-testing/)
- [confident-ai.com — LLM Agent Evaluation Guide](https://www.confident-ai.com/blog/llm-agent-evaluation-complete-guide)
- [virtuslab.com — Testing & Evaluating Agentic Systems](https://virtuslab.com/blog/ai/testing-evaluating-agentic-systems/)
- [applause.com — 6 Crucial Testing Considerations for Agentic AI](https://www.applause.com/blog/6-crucial-testing-considerations-agentic-ai/)
- [dev.to — Backend Code Review Checklist](https://dev.to/markadel/backend-code-review-checklist-280h)
- [mgsoftware.nl — Code Review Checklist Template](https://www.mgsoftware.nl/en/templates/code-review-checklist-template)