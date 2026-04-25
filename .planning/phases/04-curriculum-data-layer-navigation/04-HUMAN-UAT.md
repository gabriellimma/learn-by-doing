---
status: partial
phase: 04-curriculum-data-layer-navigation
source: [04-VERIFICATION.md]
started: 2026-04-25T00:00:00Z
updated: 2026-04-25T00:00:00Z
---

## Current Test

[awaiting human testing]

## Tests

### 1. Deep link /learning/m1/l1
expected: IDE loads with "Declarando com `let`" title and content in Brazilian Portuguese
result: [pending]

### 2. Deep link /learning/m1/l10 + Ver Resumo button
expected: Last lesson loads correctly; Topbar shows "Ver Resumo →" as a clickable link to /learning
result: [pending]

### 3. Auto-advance after passing tests (l1–l9)
expected: After all test cases pass, IDE navigates to next lesson automatically after ~2 seconds
result: [pending]

### 4. No auto-advance on l10
expected: Passing all tests on l10 does NOT trigger auto-navigation (nextUrl is null)
result: [pending]

### 5. Timer cleanup on manual navigation
expected: Navigating away before the 2-second countdown completes cancels the timer — no double navigation occurs
result: [pending]

## Summary

total: 5
passed: 0
issues: 0
pending: 5
skipped: 0
blocked: 0

## Gaps
