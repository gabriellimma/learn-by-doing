# Phase 6: Completion Popup & Module 02
**Status:** Context locked

## 1. Goal
Implement a "Congratulations" popup that appears upon lesson completion and populate **Módulo 02: Condicionais** with 10 new lessons.

## 2. Boundaries & Scope
- **In Scope:**
    - New `SuccessModal` component triggered when `allPassed` is true in `RightPanel`.
    - Modal logic: "Next Lesson" button and "Close" (stay) button.
    - 10 new lessons for Module 2 in `lib/curriculum.ts` covering `if/else`, `switch`, and `ternário`.
    - Introduction of "Intermediário" difficulty level where appropriate.
- **Out of Scope:** Modules 3-5 (deferred to subsequent phases), solution persistence (Phase 7).

## 3. Implementation Decisions
- **Popup Logic:** The popup should only appear once per lesson completion (don't spam it if they re-run a passing solution unless they've navigated away and back).
- **Navigation:** "Next Lesson" should use the `nextUrl` calculation already present in `IDEPage` or a similar central logic.
- **Language:** Brazilian Portuguese (pt-BR) for all UI copy and curriculum content.
- **Difficulty:** Modules should scale from "Iniciante" to "Intermediário".

## 4. Prior Context & Constraints
- Uses `ProgressContext` to track completion.
- Must remain compatible with current split-pane IDE layout.

## 5. Canonical Refs
- `lib/curriculum.ts` (Data Structure)
- `components/ide/RightPanel.tsx` (Execution Trigger)
- `context/ProgressContext.tsx` (State Source)

## 6. Deferred Ideas
- Modules 3 (Loops), 4 (Arrays), 5 (Objetos) will be handled in separate phases to maintain focus and quality.
