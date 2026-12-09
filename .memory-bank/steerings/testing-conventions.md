# Testing Conventions

- Framework: Playwright autotests (`@playwright/test`, TypeScript) for the frontend page; see [Stack](../tech-details/stack.md).
- Tests target the deployed page at its GitHub Pages URL (see [Hosting](../tech-details/hosting.md)),
  not a local dev server.
- Tests must run in the CI pipeline (see [CI Pipeline](../tech-details/ci-pipeline.md)),
  not only on a developer machine.
- Every interactive element on the page has a stable `data-testid` (and an accessible role where possible);
  tests locate elements with `getByRole` / `getByTestId`.
- Page logic is deterministic: no randomness, no external network calls.
