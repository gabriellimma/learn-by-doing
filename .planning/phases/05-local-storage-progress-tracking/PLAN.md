# Plan: Phase 5 - Local Storage Progress Tracking

## Goal
Implement persistent progress tracking using `localStorage` and dynamic test case evaluation with visual feedback.

## Proposed Changes

### 1. Progress Infrastructure
#### [NEW] `context/ProgressContext.tsx`
- Create a React Context to manage `completedLessons` state.
- Sync with `localStorage` (key: `jslab_progress`) on mount and updates.
- Provide `markLessonCompleted(id)` and `isLessonCompleted(id)` helpers.

#### [MODIFY] `app/layout.tsx`
- Wrap the application with `ProgressProvider`.

### 2. Test Execution & Evaluation
#### [MODIFY] `lib/curriculum.ts`
- Update `testCases` to use boolean assertions (e.g., `soma(2,3) === 5`).

#### [MODIFY] `public/sandboxWorker.js`
- Enhance worker to execute assertions and return structured result objects: `{ passed: boolean, error?: string }[]`.

#### [MODIFY] `components/ide/RightPanel.tsx`
- Update execution logic to send test cases to the worker.
- Handle `test_results` message to mark lessons completed and display success/error messages.
- Lift test result state to `IDEPage`.

### 3. Visual Feedback
#### [MODIFY] `components/ide/LeftPanel.tsx`
- Consume `testResults` state.
- Update "Testes" tab to display color-coded result cards (Green for pass, Red with error message for fail).

#### [MODIFY] `components/ide/Topbar.tsx`
- Display "✓ Concluído" badge for completed lessons.

#### [MODIFY] `app/learning/page.tsx`
- Show checkmarks next to completed lessons in the topic grid.
- Change action text to "Revisar →".

## Verification Plan
### Manual Verification
- Verify successful execution marks lesson as complete.
- Verify persistence after page reload.
- Verify visual feedback in LeftPanel "Testes" tab.
- Verify checkmarks on the landing page.
