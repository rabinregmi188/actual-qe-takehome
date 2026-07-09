# AI Prompt Log — Phase 3: Implementation (my workflow)

## Goal

Implement Playwright tests with Page Object Model, stable locators, and Docker-compatible setup helpers.

## Prompt 1

```
Implement Playwright POM tests for Actual Budget targeting http://localhost:5006.

Requirements:
- TypeScript, Page Object Model
- Locator priority: getByRole > getByLabel > getByTestId
- Handle Docker bootstrap flow: /bootstrap password setup → /login → budget
- Adapt patterns from actualbudget/actual packages/desktop-client/e2e/page-models/
- No hardcoded sleep(); use expect().toBeVisible() waits
- Include fixtures/app-setup.ts for signIn() and createLocalAccount()

Reference upstream AccountPage and Navigation page models for transaction field interaction.
```

## What I implemented

Generated:
- `fixtures/app-setup.ts` — bootstrap, signIn, openFreshBudget, createLocalAccount
- `page-objects/account.page.ts`, `budget.page.ts`, `navigation.ts`
- `tests/00-onboarding.spec.ts`, `tests/01-budget-flows.spec.ts`

## Prompt 2 (Debugging)

```
Playwright test fails: getByRole('button', { name: 'Create' }) times out after
clicking "Create new file". The app uses React Aria components.

Error context: On Docker, after sign-in the app auto-opens the last budget
instead of showing the file manager modal.

How should I fix test setup for stable account creation?
```

## Debugging outcome (what I changed)

**Fixes applied:**
1. Use `element.click()` via `page.evaluate` for React Aria buttons (from upstream `navigation.ts`)
2. Use native value setter for React controlled inputs (`Name`, `Balance` fields)
3. Simplified setup: `openFreshBudget()` handles Start fresh / existing budget / already-in-app paths
4. Unique account names per test via `testInfo.testId`
5. Added `npm run test:clean` to reset Docker volume before suite

## Prompt 3 (Review)

```
Review these Playwright tests for flakiness. Check:
- Are waits explicit?
- Do tests depend on execution order?
- Is Docker state handled?
```

## Review outcome (what I validated)

**Review actions:**
- `test.describe.configure({ mode: 'serial' })` within each feature file
- `workers: 1` in playwright.config.ts
- `test:clean` script documented for reviewers
- `waitFor` on `transaction-table` and `budget-table` before assertions

## Iteration Log

| Iteration | Issue | Resolution |
|-----------|-------|------------|
| 1 | `networkidle` timeout on page.goto | Switched to `domcontentloaded` |
| 2 | Playwright headless shell crash in sandbox | `PLAYWRIGHT_BROWSERS_PATH=./browsers` |
| 3 | Create button not found in modal | Simplified to Start fresh + reuse budget |
| 4 | React Aria button click loops | Programmatic click via evaluate |
