---
phase: 3
slug: sandbox-execution-engine
status: final
nyquist_compliant: true
wave_0_complete: true
created: 2026-04-25T02:48:00-03:00
---

# Phase 3 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Playwright (E2E) |
| **Config file** | `playwright.config.ts` |
| **Quick run command** | `npx playwright test tests/sandbox.spec.ts` |
| **Full suite command** | `npx playwright test` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx playwright test tests/sandbox.spec.ts`
- **After every plan wave:** Run `npx playwright test`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 5 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 03-01-01 | 01 | 1 | IDE-02 | — | N/A | e2e | `npx playwright test tests/sandbox.spec.ts -g "console.log captures string"` | ✅ | ✅ green |
| 03-01-02 | 01 | 1 | IDE-02 | — | N/A | e2e | `npx playwright test tests/sandbox.spec.ts -g "returning a value displays"` | ✅ | ✅ green |
| 03-01-03 | 01 | 1 | IDE-02 | — | N/A | e2e | `npx playwright test tests/sandbox.spec.ts -g "execution catches ReferenceErrors"` | ✅ | ✅ green |
| 03-01-04 | 01 | 1 | IDE-03 | — | Prevent browser hang | e2e | `npx playwright test tests/sandbox.spec.ts -g "infinite loop triggers timeout error"` | ✅ | ✅ green |
| 03-01-05 | 01 | 1 | IDE-02 | — | N/A | e2e | `npx playwright test tests/sandbox.spec.ts -g "Limpar tudo clears the console"` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] `tests/sandbox.spec.ts` — stubs for IDE-02, IDE-03
- [x] `@playwright/test install` — if no framework detected

*Existing infrastructure covers all phase requirements.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|

*All phase behaviors have automated verification.*

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 5s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-04-25
