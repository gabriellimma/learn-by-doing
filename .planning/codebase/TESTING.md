# TESTING.md — Testing Practices
_Last updated: 2026-04-25_

## Current State

**No automated test suite.** `package.json` has a stub:
```json
"scripts": {
  "test": "echo \"Error: no test specified\" && exit 1"
}
```

No test framework, no test files, no CI pipeline.

## In-App Exercise Tests

`public/learning.html` implements a runtime test runner for evaluating user code submissions. This is the core product feature, not a dev testing tool.

### Test Definition Pattern
```js
const TESTS = [
  { desc: 'soma(2, 3) deve retornar 5',        fn: (s, m) => s(2, 3) === 5 },
  { desc: 'soma(0, 0) deve retornar 0',        fn: (s, m) => s(0, 0) === 0 },
  { desc: 'soma(-1, 1) deve retornar 0',       fn: (s, m) => s(-1, 1) === 0 },
  { desc: 'multiplica(3, 4) deve retornar 12', fn: (s, m) => m(3, 4) === 12 },
  { desc: 'multiplica(0, 99) deve retornar 0', fn: (s, m) => m(0, 99) === 0 },
];
```

Each test is `{ desc: string, fn: (soma, multiplica) => boolean }`.

### Test Runner Pattern
```js
const results = TESTS.map(t => {
  let ok = false, err = null;
  try { ok = t.fn(soma || (() => {}), multiplica || (() => {})); }
  catch (e) { err = e.message; }
  if (ok) passed++;
  return { desc: t.desc, ok, err };
});
```
- Graceful fallback: if function is undefined, passes a no-op `() => {}`
- Per-test error capture — one failing test doesn't crash others
- Returns `{ desc, ok, err }` per test

### Test Display
Results rendered in the "Testes" tab and the output panel with `✓` / `✗` icons and color coding (green/red). Pass count shown in `outputStatus`.

## What's Missing for Production

| Gap | Priority |
|-----|----------|
| Dev test framework (Vitest, Jest) | High — needed before building exercise data layer |
| E2E tests (Playwright/Cypress) for UI | Medium |
| Sandbox timeout protection (infinite loops) | High — `new Function()` with no timeout will hang browser |
| Test coverage for exercise content correctness | Medium |
| CI pipeline | Medium |

## Recommended Next Steps

If adding a build step (e.g., Vite), introduce **Vitest** for unit tests alongside it. Exercise definitions should be extracted to a data layer and tested independently of the UI.
