# Task: frontend module with Playwright tests

Status: planned.

## Scope
- Module `ui-playground`: a simple frontend page in `docs/`, hosted on GitHub Pages — a set of UI elements with logic.
- Playwright autotests in `tests/` that click through every element and verify its logic, run against the Pages URL.
- A GitHub Actions pipeline that runs the tests, started manually; it does not deploy.

## Open questions
- The Pages URL (tests' base URL) — see [Hosting](../tech-details/hosting.md).
