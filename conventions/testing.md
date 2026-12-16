# Testing

- **The console is part of the product.** Every e2e test fails on any console error or warning,
  uncaught exception, HTTP error or failed request. Exemptions are documented one by one in the
  fixture, with a reason that holds for real visitors.
- Playwright in Chromium, Firefox and WebKit on the built output (served like Pages, with real
  404s; `templates/tests/serve.mjs`), plus a dev-server project where the framework has dev-only
  warnings (React keys, hydration).
- Low-spec project (`templates/tests/lowspec.mjs`): CPU 4–6x slower + software GL, budgets from
  foundations/performance.md, run alone: `workers: 1` and `dependencies` on every other browser
  project, so no other engine competes for the CPU while it measures.
- axe accessibility checks on key pages.
- Every bug gets a regression test that fails before the fix.
- Deterministic under load: wait on state, not time (`expect.poll`, `page.clock`), record
  transient UI instead of racing it.
- Screenshots at 390 and 1440 px for every UI change, taken sequentially.
