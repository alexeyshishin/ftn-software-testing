# Stack

## Frontend
- Plain HTML, CSS and vanilla JS. No framework, no build step.
- The page lives in `docs/`; GitHub Pages serves it from branch `main`, folder `/docs` (see [Hosting](hosting.md)).

## Tests
- `@playwright/test` with TypeScript on Node LTS.
- Tests live in `tests/`.
- Base URL comes from the `BASE_URL` environment variable (the GitHub Pages URL).
- CI runs Chromium by default; Firefox and WebKit may be added later.
- On failure the pipeline uploads traces and the HTML report as workflow artifacts.

## Layout
The repository holds only this module.

```text
docs/    # the page served by GitHub Pages
tests/   # Playwright tests
```
