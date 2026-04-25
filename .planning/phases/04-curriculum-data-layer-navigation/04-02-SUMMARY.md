---
phase: 04-curriculum-data-layer-navigation
plan: "02"
subsystem: ide-navigation
tags: [auto-advance, timer, topbar, navigation]
dependency_graph:
  requires: [04-01]
  provides: [lesson-completion-flow]
  affects: [app/learning/[moduleId]/[lessonId]/page.tsx, components/ide/Topbar.tsx]
tech_stack:
  added: []
  patterns: [useRef timer cleanup, handleTestResults callback]
key_files:
  created: []
  modified:
    - app/learning/[moduleId]/[lessonId]/page.tsx
    - components/ide/Topbar.tsx
decisions:
  - Timer ref (advanceTimerRef) cleared on lessonId change to prevent double-navigation
  - nextUrl computed from static curriculum array — no open redirect risk
metrics:
  duration: "~10 minutes"
  completed: "2026-04-25"
---

# Phase 04 Plan 02: Auto-advance Timer and Ver Resumo Link Summary

Auto-advance wired in IDEPage using a 2-second setTimeout that fires router.push(nextUrl) when all tests pass; Topbar last-lesson branch replaced with a "Ver Resumo →" Link to /learning.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Add auto-advance timer in IDEPage | 440bc8c | app/learning/[moduleId]/[lessonId]/page.tsx |
| 2 | Replace disabled Topbar button with Ver Resumo link | b11ffb2 | components/ide/Topbar.tsx |

## What Was Built

**Task 1 — IDEPage auto-advance:**
- Added `advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)` after `isResizing` ref
- Extended lessonId `useEffect` to clear the timer ref on lesson navigation (prevents orphaned timers)
- Added `handleTestResults` function: calls `setTestResults`, checks if all results passed, and if `nextUrl` exists schedules `router.push(nextUrl)` after 2000ms
- Wired `RightPanel onTestResults={handleTestResults}` (was `setTestResults`)

**Task 2 — Topbar Ver Resumo:**
- Replaced the `disabled` button branch in the next-button conditional with `<Link href="/learning">Ver Resumo →</Link>`
- The `Link` component was already imported; no new imports needed

## Deviations from Plan

None — plan executed exactly as written.

## Verification Results

- `advanceTimerRef` appears 4 times in page.tsx (declaration, clearTimeout, null reset, setTimeout assignment)
- `handleTestResults` appears 2 times (function definition + RightPanel prop)
- `onTestResults={setTestResults}` — 0 matches (replaced)
- `Ver Resumo` — 1 match in Topbar.tsx
- `href="/learning"` — 2 matches in Topbar.tsx (logo + Ver Resumo)
- `disabled` — 0 matches in next-button context (only remains on Anterior button)
- `npx tsc --noEmit` — passed with zero errors

## Self-Check: PASSED

- app/learning/[moduleId]/[lessonId]/page.tsx: FOUND
- components/ide/Topbar.tsx: FOUND
- Commit 440bc8c: FOUND
- Commit b11ffb2: FOUND
