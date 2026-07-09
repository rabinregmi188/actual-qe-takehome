# AI Prompt Log — Phase 1: Exploration (my workflow)

## Goal

Explore Actual Budget after Docker setup and identify high-value E2E test targets.

## Prompt 1

```
I'm setting up Actual Budget locally with Docker on port 5006 for a QE take-home
exercise. Help me understand:

1. The first-time user flow (bootstrap, password, budget creation)
2. The top 3–5 user-critical workflows for envelope budgeting
3. What to exclude from E2E scope (bank sync, imports, etc.)
4. Whether Actual already has Playwright tests I should not duplicate
```

## What I took from the response

- **Docker flow**: `actualbudget/actual-server:latest` on port 5006; first visit sets a server password, then I can create/open a budget file.
- **Core workflows**: onboarding, account setup, transaction entry, categorization, envelope allocation.
- **What I excluded**: bank sync (external APIs), CSV import, mobile-only flows.
- **Existing upstream tests**: Actual already has Playwright E2E in `packages/desktop-client/e2e/`. For this take-home I chose to implement a **standalone** suite under `qe-takehome/` to make my work easy to review.

## Prompt 2

```
I explored the app manually. After Docker first boot I see:
- /bootstrap → "Welcome to Actual!" → password setup
- /login → sign in
- / → file manager with "Start fresh" / "Create new file"

Which two features best demonstrate QE skills for a take-home with 8–12 test cases?
```

## What I decided (based on what I saw in the app)

Recommended:
1. **Onboarding & Account Setup** (5 cases)
2. **Transactions & Envelope Budgeting** (5–7 cases)

## Decisions Made

| Decision | Rationale |
|----------|-----------|
| Standalone `qe-takehome/` folder | Clear deliverables; matches Docker setup requirement |
| Two features, 11 test cases | Within scope; covers critical paths |
| Serial test execution | Shared Docker server avoids race conditions |
| `npm run test:clean` resets volume | Reproducible runs for reviewers |

## Manual Exploration Notes

- Bootstrap URL: `http://localhost:5006/bootstrap`
- Login URL: `http://localhost:5006/login`
- Empty budget lands on `/accounts` with "Add account" prompt
- Default categories include **Food** (used in transaction tests)
- Key `data-testid` values: `account-name`, `account-balance`, `transaction-table`, `budget-table`
