# Phase 4: Curriculum Data Layer & Navigation - Context

**Gathered:** 2026-04-25
**Status:** Ready for planning

<domain>
## Phase Boundary

Complete Module 1 with a full Variáveis & Tipos topic (~10 exercises), confirm the curriculum data layer and navigation work end-to-end (lesson deep linking, sequential navigation), and wire the completion flow. Infrastructure already exists — this phase fills in lesson content and finalizes behavior.

</domain>

<decisions>
## Implementation Decisions

### Module & Topic Structure
- **D-01:** One module = one topic. Module 1 focuses on **Variáveis & Tipos** (variables and types from absolute zero).
- **D-02:** Each topic has ~10 exercises. The goal is knowledge consolidation through repetition, not brevity.
- **D-03:** Existing lessons (l1: Funções básicas, l2: Condicionais) are correct infrastructure tests but the real Module 1 content is Variáveis & Tipos. Restructure curriculum so Module 1 = Variáveis & Tipos with 10 exercises.
- **D-04:** Module 1 covers: var/let/const declarations, string/number/boolean types, typeof operator, type coercion basics, and practical manipulation exercises.

### Lesson Content Format
- **D-05:** Every lesson must include an `exampleCode` block showing the concept in use — required for all exercises, not just introductory ones. Beginner-friendly.
- **D-06:** Number of test cases varies by exercise complexity: simple exercises get 2 test cases, complex ones get 4–5.
- **D-07:** All UI copy remains in Brazilian Portuguese (lesson titles, descriptions, task descriptions, hints, test case labels).

### Post-lesson Completion Flow
- **D-08:** After passing all tests, auto-advance to next lesson after 2 seconds. No manual click required.
- **D-09:** On the last lesson of a module, the Topbar "Próximo" button navigates to `/learning` (overview) and is labeled "Ver Resumo".

### Pending Navigation Fixes
- **D-10:** UAT tests 3 (lesson deep linking) and 4 (sequential navigation) are pending — verify these work with the new curriculum structure and fix if broken.

### Claude's Discretion
- Exact 10 exercise titles and content within the Variáveis & Tipos topic — Claude authors all lesson text, descriptions, task descriptions, hints, and test cases
- Auto-advance animation/transition style (simple vs fade)
- Whether to keep l1/l2 as separate module or fold into Module 1

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Data layer
- `lib/curriculum.ts` — Current Lesson/Module interface and curriculum array. All new lessons follow this structure.
- `app/learning/[moduleId]/[lessonId]/page.tsx` — IDE page with navigation logic (nextUrl, prevUrl calculation).

### Overview & navigation
- `app/learning/page.tsx` — Topic overview page; reads from curriculum. Links use `/learning/${mod.id}/${lesson.id}`.
- `components/ide/Topbar.tsx` — Topbar shows lesson title, progress, prev/next buttons. End-of-module behavior goes here.

### Progress tracking integration
- `context/ProgressContext.tsx` — isLessonCompleted() is already wired; completion auto-advance hooks here.

### Requirements
- `.planning/REQUIREMENTS.md` — CURR-01, CURR-02, CURR-03 requirements this phase covers.
- `.planning/ROADMAP.md` — Phase 4 goal and success criteria.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `lib/curriculum.ts` — Lesson interface with id, title, description, exampleCode, taskDescription, hint, testCases[], defaultCode. All new lessons must match this shape exactly.
- `context/ProgressContext.tsx` — isLessonCompleted(lessonId) available for completion-aware UI.
- `components/ide/RightPanel.tsx` — Runs tests and calls onTestResults callback. Completion detection happens here.

### Established Patterns
- Routing: `/learning/[moduleId]/[lessonId]` — module id is `m1`, lesson ids are `l1`, `l2`, etc.
- CSS Variables: var(--bg), var(--fg), var(--accent) (#00ff88), var(--surface) — dark terminal aesthetic.
- All copy in Brazilian Portuguese.

### Integration Points
- Auto-advance after test pass: `RightPanel` calls `onTestResults` → parent `IDEPage` checks all passed → triggers router.push to nextUrl after 2s delay.
- End-of-module nav: `IDEPage` detects `nextUrl === null` and passes `isLastLesson` prop to `Topbar`, which renders "Ver Resumo →" linking to `/learning`.

</code_context>

<specifics>
## Specific Ideas

- "We will have more than one lesson per topic — when learning conditionals, we have to do at least 10 exercises." This is a core pedagogical principle: consolidation through repetition, not one-and-done.
- Module 1 starts from absolute zero with Variáveis & Tipos — the true beginner entry point before functions or conditionals.

</specifics>

<deferred>
## Deferred Ideas

- Conditionals topic (10+ exercises) — next module after Module 1 ships
- Functions topic (10+ exercises) — future module
- String methods topic — future module
- Loops topic — future module
- Celebration overlay on lesson completion — noted but deferred (current: auto-advance after 2s)

</deferred>

---

*Phase: 04-curriculum-data-layer-navigation*
*Context gathered: 2026-04-25*
