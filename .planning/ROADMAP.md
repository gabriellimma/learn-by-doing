# Roadmap

**12 phases** | **14 requirements mapped** | All covered ✓

| # | Phase | Goal | Requirements | Success Criteria |
|---|-------|------|--------------|------------------|
| 1 | Next.js Foundation & Landing Page | Setup Next.js, port CSS tokens, build landing page. | PLAT-01, PLAT-02, PLAT-03 | 3 |
| 2 | IDE UI & CodeMirror Setup | Build split-pane UI and integrate CodeMirror 6. | IDE-01 | 3 |
| 3 | Sandbox Execution Engine | Implement Web Worker for safe JS execution. | IDE-02, IDE-03 | 3 |
| 4 | Curriculum Data Layer & Navigation | Decouple content and build topic/exercise routing. | CURR-01, CURR-02, CURR-03 | 3 | ✓ |
| 5 | Local Storage Progress Tracking | Persist progress to local storage. | PROG-01, PROG-02 | 4 | ✓ |
| 6 | Completion Popup & Module 02 | Success modal UI and 10 Condicionais lessons. | CURR-04, CURR-05 | 3 | ✓ |
| 7 | Module 03: Loops | 10 lessons on loops (for, while, for...of). | CURR-06 | 1 |
| 8 | Module 04: Arrays | 10 lessons on arrays and array methods. | CURR-07 | 1 |
| 9 | Module 05: Objetos | 10 lessons on objects and properties. | CURR-08 | 1 |
| 10 | Phase 1 Missing Plans | Create missing plans for Phase 1. | PLAT-01, PLAT-02, PLAT-03 | 1 |
| 11 | Phase 2 Missing Plans | Create missing plans for Phase 2. | IDE-01 | 1 |
| 12 | Solution Persistence | Save correct code per lesson. | PROG-03 | 1 | ✓ |

## Phase Details

### Phase 1: Next.js Foundation & Landing Page
**Goal**: Setup Next.js, port existing CSS, build the landing page.
**Requirements**: PLAT-01, PLAT-02, PLAT-03
**Success Criteria**:
1. Next.js app runs locally with App Router.
2. Global CSS and tokens match the prototype exactly.
3. Landing page renders the hero, features, and module grid component.

### Phase 2: IDE UI & CodeMirror Setup
**Goal**: Build the split-pane IDE interface and integrate CodeMirror 6.
**Requirements**: IDE-01
**Success Criteria**:
1. Split-pane layout is responsive and matches the prototype design.
2. CodeMirror 6 editor is functional as a Client Component without SSR errors.
3. JavaScript syntax highlighting is active.

### Phase 3: Sandbox Execution Engine
**Goal**: Implement the Web Worker for safe, browser-based JavaScript execution.
**Requirements**: IDE-02, IDE-03
**Success Criteria**:
1. Code written in the editor executes and prints to an output window.
2. Infinite loops (e.g., `while(true) {}`) are caught and terminated via timeout.
3. Worker initializes cleanly in the Next.js environment.

### Phase 4: Curriculum Data Layer & Navigation
**Goal**: Decouple content from UI and build the routing/navigation for exercises.
**Requirements**: CURR-01, CURR-02, CURR-03
**Plans:** 2 plans

Plans:
- [ ] 04-01-PLAN.md — Author 10 Variáveis & Tipos lessons in lib/curriculum.ts
- [ ] 04-02-PLAN.md — Wire auto-advance and "Ver Resumo" end-of-module button

**Success Criteria**:
1. Exercise content is loaded from structured data (JSON/MDX) into the UI.
2. Next/Prev buttons successfully navigate between exercises.
3. Users can jump directly into any topic via the topic overview page.

### Phase 5: Local Storage Progress Tracking ✓
**Goal**: Persist user progress so they can resume learning.
**Requirements**: PROG-01, PROG-02
**Success Criteria**:
1. Completing an exercise successfully saves its status to `localStorage`.
2. Refreshing the page retains the completed state.
3. Topic overview page shows accurate completion indicators.
4. "Testes" tab provides real-time visual feedback (green/red cards) with error details.

### Phase 6: Completion Popup & Module 02
**Goal**: Success modal UI and 10 Condicionais lessons.
**Requirements**: CURR-04, CURR-05
**Success Criteria**:
1. Modal appears with "Next Lesson" and "Close" buttons on completion.
2. 10 high-quality lessons added for Condicionais (pt-BR).
3. "Intermediário" difficulty level introduced.

### Phase 7: Module 03: Loops
**Goal**: 10 lessons on loops.
**Success Criteria**:
1. 10 lessons covering `for`, `while`, and `for...of`.

### Phase 8: Module 04: Arrays
**Goal**: 10 lessons on arrays.
**Success Criteria**:
1. 10 lessons covering methods like `map`, `filter`, `push`, etc.

### Phase 10: Phase 1 Missing Plans
**Goal**: Create plans for Phase 1 — Next.js Foundation & Landing Page.
**Source phase**: Phase 1
**Success Criteria**:
1. PLAN.md files exist for all Phase 1 work.

### Phase 11: Phase 2 Missing Plans
**Goal**: Create plans for Phase 2 — IDE UI & CodeMirror Setup.
**Source phase**: Phase 2
**Success Criteria**:
1. PLAN.md files exist for all Phase 2 work.

### Phase 12: Solution Persistence ✓
**Goal**: Save user's correct code to localStorage so it persists when they revisit a finished lesson.
**Requirements**: PROG-03
**Status**: Completed
**Success Criteria**:
1. Correct code saved per lesson.

## Backlog

No items in backlog.

## Todos

- [ ] **Save correct code per lesson** — When a user passes all test cases, save their working code to localStorage so that when they revisit a completed lesson, they can see how they solved it. Surface this in the IDE as a "Minha solução" view alongside the default starter code.
