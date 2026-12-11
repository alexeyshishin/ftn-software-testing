# ui-playground

A static page with 13 UI widgets and the Playwright tests that click through them.

The page lives in `docs/` and is plain HTML, CSS and vanilla JS with no build step. It has a counter, toggle, checkbox group, radio buttons, text input, form validation, select, accordion, tabs, modal, todo list, slider and tooltip.

GitHub Pages serves it from the `main` branch, folder `/docs`, at https://alexeyshishin.github.io/ftn-software-testing/ once `docs/` is merged.

## Install

Node 20 or newer is required. `npm run test:faults` needs Node 22.18 or newer: it loads `tests/faults/catalog.ts` through Node's built-in TypeScript support.

```bash
npm ci
npx playwright install chromium
```

## Run the tests

The tests in `tests/` run in Chromium against a deployed page. `BASE_URL` is required: the config throws without it.

```bash
BASE_URL=https://alexeyshishin.github.io/ftn-software-testing/ npm test
```

To test the local copy, serve `docs/` and point `BASE_URL` at it.

```bash
python3 -m http.server 8080 --directory docs
```

```bash
BASE_URL=http://localhost:8080/ npm test
```

Locally the suite runs on one worker. When `CI` is set to anything except `false` or `0`, it runs on three. Every run writes a Markdown summary to `test-report/report.md`: how many tests ran, passed, failed and were skipped, and for each failed test the element from the failing locator in the error.

Other scripts: `npm run typecheck` checks the types, `npm run lint` lints `docs/` with Biome, `npm run report` opens the last HTML report.

### Test layout

Specs reach the page through page objects in `tests/pages/`, which the `playground` fixture from `tests/support/fixtures.ts` provides. `tests/a11y/` holds the accessibility specs: `axe.spec.ts` checks the whole page, each widget section and states such as the open dialog against WCAG 2.1 A/AA with axe-core through `@axe-core/playwright`, and `keyboard.spec.ts` drives the widgets from the keyboard.

### Requirement tags

Each page test is tagged with the requirements it covers, such as `@REQ-FORM-02`. To run the tests of one widget or one requirement, pass the tag prefix or the full tag to `--grep`:

```bash
BASE_URL=http://localhost:8080/ npx playwright test --grep @REQ-FORM-
```

`tests/design/traceability.spec.ts` runs as part of `npm test` and fails when the tags, the requirements and the traceability matrix in `TEST_DESIGN.md`, and the fault catalog do not match.

### Fault injection

```bash
BASE_URL=http://localhost:8080/ npm run test:faults
```

The script first runs the whole suite without faults as a control. Then, for each of the 13 faults in `tests/faults/catalog.ts`, it runs that widget's spec with `BUG=<fault id>`. The fixture intercepts `widgets/<widget>.js` with `page.route` and swaps one code fragment, so `docs/` itself never contains a defect. A fault counts as killed when the test named in the catalog fails. The results go to `test-report/fault-injection.md`, and the script exits with 0 only when all 13 faults are killed.

## Git hooks

`npm ci` runs the `prepare` script, which points `core.hooksPath` at `.githooks/`. No extra hook manager is needed.

Biome runs with `preset: "all"` and every rule group set to `error`, so any finding is blocking. The only exceptions are the per-file overrides in `biome.json`: `noImportantStyles` for `docs/styles.css` and `useSemanticElements` for `docs/index.html`.

- `pre-commit` runs `biome lint --staged --error-on-warnings`, so staged JS, CSS and HTML files in `docs/` are linted and any warning or error blocks the commit.
- `pre-push` runs `biome lint --error-on-warnings` over all of `docs/`, then `npm run typecheck`, then `scripts/test-local.sh`. The script serves `docs/` on a free local port and runs the Playwright suite against it, so Chromium must be installed (`npx playwright install chromium`).

## CI

`.github/workflows/playwright.yml` starts only by hand (`workflow_dispatch`). It takes a `base_url` input or the `BASE_URL` repository variable and runs the tests on three workers. It does not deploy the page.

Every run uploads a `test-report` artifact with `report.md`, green or red. If the run stops before the tests finish, for example when `base_url` is empty or unreachable, the file is a short stub with the outcome of each step. On failure the workflow also uploads `playwright-results`: the HTML report and traces.

## Documentation

[TEST_DESIGN.md](TEST_DESIGN.md) describes the test design: requirements derived from the widget code, equivalence partitions and boundary values, the form decision table, state transitions for the todo list and the dialog, the traceability matrix and the fault catalog.
