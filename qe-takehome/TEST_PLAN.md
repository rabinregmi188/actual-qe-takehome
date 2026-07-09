# Actual Budget — E2E Test Plan

**Project:** [Actual Budget](https://github.com/actualbudget/actual)  
**Test framework:** Playwright (TypeScript)  
**Environment:** Docker (`actualbudget/actual-server:latest` on port 5006)  
**Author:** QE Take-Home Submission

---

## 1. Scope & Objectives

Validate two core user journeys in Actual Budget's envelope-budgeting workflow:

1. **Onboarding & Account Setup** — new user can access the server, create a budget, and add an account.
2. **Transactions & Envelope Budgeting** — user can record spending, categorize it, allocate funds, and see budget impact.

### In Scope

- Server bootstrap and sign-in
- Creating a fresh budget file
- Adding on-budget accounts with initial balances
- Manual transaction entry and categorization
- Budget category allocation and spent tracking

### Out of Scope

- Bank sync (GoCardless / SimpleFIN)
- CSV import
- Mobile viewport tests
- Visual regression testing
- Multi-device sync verification

---

## 2. Test Environment

| Component | Value |
|-----------|-------|
| App URL | `http://localhost:5006` |
| Docker image | `actualbudget/actual-server:latest` |
| Browser | Chromium (Desktop) |
| Server password | `qe-test-password-123` (override via `ACTUAL_SERVER_PASSWORD`) |
| Parallelism | Serial (`workers: 1`) for stability |

### Prerequisites

```bash
docker compose up -d        # from qe-takehome/
cd e2e && npm install
npm run test:clean          # recommended: resets data volume before run
```

---

## 3. Risk Areas & Mitigations

| Risk | Mitigation |
|------|------------|
| React Aria buttons detach under load | Programmatic `element.click()` via `page.evaluate` |
| React controlled inputs reject `.fill()` | Native value setter + `input` event dispatch |
| Persistent Docker volume accumulates state | `npm run test:clean` resets volume before suite |
| Budget table virtualized rendering | `waitFor` on `data-testid` anchors before assertions |
| Auto-open last budget after sign-in | Helper handles file list, Start fresh, and existing budget paths |

---

## 4. Feature 1: Onboarding & Account Setup

### User Story

As a new user, I want to set up my budget server and add my first bank account so I can start tracking finances.

### Test Cases

| ID | Title | Priority | Automation |
|----|-------|----------|------------|
| TC-001 | Server is reachable and shows bootstrap or login | P0 | `onboarding.spec.ts` |
| TC-002 | User can sign in after server bootstrap | P0 | `onboarding.spec.ts` |
| TC-003 | User can start a fresh budget | P0 | `onboarding.spec.ts` |
| TC-004 | User can create on-budget account with $1,000 balance | P0 | `onboarding.spec.ts` |
| TC-005 | Account appears in sidebar navigation | P0 | `onboarding.spec.ts` |

#### TC-001: Server is reachable

- **Preconditions:** Docker container running on port 5006
- **Steps:** Navigate to `http://localhost:5006`
- **Expected:** Bootstrap welcome (`/bootstrap`) or login page (`/login`) is displayed

#### TC-004: Create account with balance

- **Preconditions:** Signed in with empty budget
- **Steps:**
  1. Click **Add account** → **Create a local account**
  2. Enter name `QE Checking`, balance `1000`
  3. Click **Create**
- **Expected:**
  - Account balance shows `1,000.00`
  - Starting balance transaction: payee `Starting Balance`, credit `1,000.00`

---

## 5. Feature 2: Transactions & Envelope Budgeting

### User Story

As a budgeter, I want to record expenses and assign them to categories so I can track spending against my envelope allocations.

### Test Cases

| ID | Title | Priority | Automation |
|----|-------|----------|------------|
| TC-010 | Add manual expense transaction | P0 | `transactions-budget.spec.ts` |
| TC-011 | Categorize transaction to Food | P0 | `transactions-budget.spec.ts` |
| TC-012 | Account balance updates after expense | P0 | `transactions-budget.spec.ts` |
| TC-013 | Allocate funds to Food category | P0 | `transactions-budget.spec.ts` |
| TC-014 | Category spent reflects transaction | P0 | `transactions-budget.spec.ts` |
| TC-015 | Budget summary shows available funds | P1 | `transactions-budget.spec.ts` |

#### TC-014: Category spent reflects transaction

- **Preconditions:** Account with $1,000 balance exists
- **Steps:**
  1. Add transaction: payee `Restaurant`, category `Food`, debit `32.10`
  2. Navigate to **Budget**
  3. Check Food category spent column
- **Expected:** Food spent shows `32.10`

---

## 6. Traceability Matrix

| Test Case | Spec File | Page Objects Used |
|-----------|-----------|-------------------|
| TC-001 | `e2e/tests/00-onboarding.spec.ts` | n/a |
| TC-003 – TC-015 | `e2e/tests/01-budget-flows.spec.ts` | `AccountPage`, `BudgetPage`, `Navigation` |

---

## 7. Future Improvements

- Per-test budget isolation via **Create new file** with unique names
- API-based test data seeding for faster setup
- CI pipeline with Docker-in-Docker
- Negative tests: invalid amounts, duplicate account names
- CSV import workflow coverage
