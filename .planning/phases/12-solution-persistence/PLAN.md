# Plan: Phase 999.1 - Solution Persistence

Implement automatic saving of successful solutions and loading them by default.

## Proposed Changes

### 1. Persistence Layer
#### [MODIFY] `context/ProgressContext.tsx`
- Update `ProgressContextType` to include `solutions: Record<string, string>`.
- Add `saveSolution(lessonId: string, code: string)` function.
- Add `getSolution(lessonId: string): string | null` function.
- Update `localStorage` sync to handle both `completedLessons` and `solutions`.

### 2. IDE Integration
#### [MODIFY] `components/ide/RightPanel.tsx`
- In `useEffect` that handles lesson changes:
    - Check if a saved solution exists in `ProgressContext`.
    - If it exists, set the initial code to the saved solution.
    - Otherwise, use `lesson.defaultCode`.
- In `worker.onmessage` (when `allPassed` is true):
    - Call `saveSolution(lesson.id, code)`.

## Verification Plan

### Manual Verification
1. Navigate to a lesson (e.g., Module 1 Lesson 1).
2. Solve the exercise and click "Executar".
3. Verify it passes and marks as complete.
4. Refresh the page.
5. Verify the code in the editor is YOUR solution, not the starter code.
6. Click "Resetar".
7. Verify it reverts to the starter code.
8. Re-run the solution and verify it saves again.
9. Navigate to a different lesson and back; verify solution persists.
