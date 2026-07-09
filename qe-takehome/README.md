# QE Take-Home: Actual Budget E2E Tests

Playwright end-to-end tests for [Actual Budget](https://github.com/actualbudget/actual), run against a local Docker deployment.

## Quick Start

```bash
# 1. Start Actual Budget server
cd qe-takehome
docker compose up -d

# 2. Install dependencies & browsers
cd e2e
npm install
npx playwright install chromium   # first time only

# 3. Run tests (resets Docker volume for a clean slate)
npm run test:clean

# Or run without reset (faster, but may fail if data exists)
npm test
```

## Project Structure

```
qe-takehome/
├── TEST_PLAN.md              # Test plan with cases TC-001 – TC-015
├── docker-compose.yml        # Actual server on port 5006
├── ai-prompts/               # AI agent interaction logs
├── README.md
└── e2e/
    ├── fixtures/             # Server bootstrap & sign-in helpers
    ├── page-objects/         # Page Object Model classes
    ├── tests/
    │   ├── 00-onboarding.spec.ts
    │   └── 01-budget-flows.spec.ts
    └── playwright.config.ts
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `BASE_URL` | `http://localhost:5006` | Actual server URL |
| `ACTUAL_SERVER_PASSWORD` | `qe-test-password-123` | Server password set on first bootstrap |

## Running Tests

| Command | Description |
|---------|-------------|
| `npm test` | Run all tests headless |
| `npm run test:clean` | Reset Docker volume, then run tests |
| `npm run test:headed` | Run with visible browser |
| `npm run test:ui` | Playwright UI mode |
| `npm run report` | Open HTML report after a run |

## Features Under Test

1. **Onboarding & Account Setup** — server access, fresh budget, account creation
2. **Transactions & Envelope Budgeting** — expense entry, categorization, budget allocation

See [TEST_PLAN.md](./TEST_PLAN.md) for full test case details.

## Notes

- Tests run serially (`workers: 1`) to avoid shared-server race conditions.
- Locator patterns adapted from Actual's upstream E2E suite (`packages/desktop-client/e2e/`).
- `npm run test:clean` is recommended before submission to ensure reproducible results.
