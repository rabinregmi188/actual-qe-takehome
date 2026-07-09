# AI Prompt Log — Phase 2: Test Planning (my workflow)

## Goal

Draft structured test cases with priorities, preconditions, and traceability.

## Prompt 1

```
Given Actual Budget's envelope budgeting model, draft E2E test cases for:

Feature 1: Onboarding & account setup
Feature 2: Transaction entry and categorization

Format as a table with: ID, Title, Priority, Preconditions, Steps, Expected Result.
Include edge cases and explicitly list out-of-scope items.
Target 8–12 test cases total.
```

## Draft I started from

Produced TC-001 through TC-015 covering:
- Server bootstrap/login visibility
- Fresh budget creation
- Account creation with starting balance
- Sidebar navigation
- Manual transaction entry
- Category assignment
- Balance updates
- Budget allocation and spent tracking

## Prompt 2

```
Review this test plan for gaps:
- Are assertions user-visible (not implementation details)?
- Do tests avoid bank sync and external dependencies?
- Is there traceability from test case ID to spec file?
- What are the top flakiness risks with Actual's React UI?
```

## Adjustments I made

**Improvements applied:**
- Assertions use visible text (`1,000.00`, `Food`, `32.10`) not internal IDs
- Added risk/mitigation table (React Aria clicks, controlled inputs, Docker state)
- Added traceability matrix mapping TC-IDs → spec files → page objects
- Recommended `workers: 1` and Docker volume reset

## Final Test Plan

Saved to [`TEST_PLAN.md`](../TEST_PLAN.md).

## Traceability

| Feature | Cases | Spec File |
|---------|-------|-----------|
| Server access | TC-001 | `e2e/tests/00-onboarding.spec.ts` |
| Onboarding & accounts + transactions + budget | TC-003 – TC-015 | `e2e/tests/01-budget-flows.spec.ts` |
