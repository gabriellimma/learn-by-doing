# Phase 4: Curriculum Data Layer & Navigation - Research

**Researched:** 2026-04-25
**Domain:** Curriculum data authoring, Next.js 16 App Router client navigation, auto-advance UX
**Confidence:** HIGH

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- D-01: One module = one topic. Module 1 = Variáveis & Tipos.
- D-02: Each topic has ~10 exercises.
- D-03: Restructure Module 1 — replace l1/l2 (Funções/Condicionais) with 10 Variáveis & Tipos exercises.
- D-04: Module 1 covers: var/let/const, string/number/boolean types, typeof, type coercion basics, practical manipulation.
- D-05: Every lesson must include an `exampleCode` block. Required, not optional.
- D-06: Number of test cases varies by complexity: simple = 2, complex = 4–5.
- D-07: All UI copy in Brazilian Portuguese.
- D-08: After all tests pass, auto-advance to next lesson after 2-second delay. No manual click.
- D-09: On last lesson, Topbar "Próximo" button navigates to `/learning` and is labeled "Ver Resumo".
- D-10: UAT tests 3 (deep linking) and 4 (sequential navigation) must pass after restructure.

### Claude's Discretion
- Exact 10 exercise titles and content within Variáveis & Tipos
- Auto-advance animation/transition style (simple vs fade)
- Whether to keep l1/l2 as separate module or fold into Module 1

### Deferred Ideas (OUT OF SCOPE)
- Conditionals topic (10+ exercises)
- Functions topic (10+ exercises)
- String methods topic
- Loops topic
- Celebration overlay on lesson completion
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| CURR-01 | User can read structured exercise content decoupled from the UI components. | `lib/curriculum.ts` already exports typed `Module[]` array. Adding 10 lessons extends the existing structure — no architectural change needed. |
| CURR-02 | User can navigate to the previous or next exercise within a topic. | `IDEPage` already computes `prevUrl`/`nextUrl` from curriculum index. Auto-advance adds `router.push(nextUrl)` after 2s when all tests pass. |
| CURR-03 | User can jump directly to any topic without being forced to start at zero. | `/learning/[moduleId]/[lessonId]` dynamic route already exists. Overview page links each lesson individually. UAT 3 (deep linking) validates this. |
</phase_requirements>

---

## Summary

Phase 4 is primarily a **content authoring and wiring phase**, not an infrastructure phase. The routing, data shape, and component hierarchy are all in place from earlier phases. The three tasks are: (1) replace the two placeholder lessons with 10 Variáveis & Tipos lessons in `lib/curriculum.ts`, (2) add auto-advance logic (setTimeout → router.push) in `IDEPage` when `onTestResults` reports all passed, and (3) change the "Próximo" button label to "Ver Resumo" when `nextUrl` is null.

UAT tests 3 and 4 test the existing routing mechanism — they are currently pending because no link was manually tested, not because the routing is broken. Once the curriculum has valid lessons at m1/l1 through m1/l10 the tests should pass as-is.

**Primary recommendation:** Author 10 lessons in `lib/curriculum.ts`, wire auto-advance in `IDEPage`, update `Topbar` for end-of-module state. No new files, no new libraries.

---

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Curriculum content (lessons, test cases) | Static data (`lib/`) | — | Pure TypeScript array, no server needed |
| Lesson routing / deep linking | Frontend (App Router) | — | Dynamic `[moduleId]/[lessonId]` segments already resolve |
| Prev/next navigation | Client component (`IDEPage`) | `Topbar` | URL calculation in IDEPage; button rendering in Topbar |
| Auto-advance after test pass | Client component (`IDEPage`) | `RightPanel` (trigger) | RightPanel fires `onTestResults`; IDEPage owns the timer + router.push |
| End-of-module "Ver Resumo" label | Client component (`Topbar`) | `IDEPage` (prop) | IDEPage passes `isLastLesson` (or `nextUrl === null`) to Topbar |
| Progress persistence | `ProgressContext` | `RightPanel` (writes) | Already wired — `markLessonCompleted` called on all-pass |

---

## Standard Stack

This phase introduces zero new libraries. All dependencies are already installed.

| What | Version | Source |
|------|---------|--------|
| Next.js | 16.2.4 | `node_modules/next/package.json` [VERIFIED: local] |
| TypeScript | in use | Existing codebase |
| `useRouter` (next/navigation) | 16.2.4 | Already imported in IDEPage [VERIFIED: codebase] |
| `setTimeout` / `clearTimeout` | browser | Standard Web API |

**Installation:** None required.

---

## Architecture Patterns

### Existing Data Flow (verified by code reading)

```
lib/curriculum.ts  (static typed array)
        │
        ▼
app/learning/[moduleId]/[lessonId]/page.tsx  (IDEPage, "use client")
  ├── computes prevUrl / nextUrl from curriculum index
  ├── passes lesson to LeftPanel (read) and RightPanel (execute)
  ├── receives onTestResults callback from RightPanel
  └── Topbar receives prevUrl / nextUrl / lesson metadata

RightPanel  →  Worker  →  onTestResults callback  →  IDEPage state
                                                           │
                                                     [NEW] auto-advance timer
                                                           │
                                                     router.push(nextUrl)
```

### Pattern: Auto-Advance After Test Pass

Wire in `IDEPage`. When `setTestResults` is called with all-passing results AND `nextUrl` exists, schedule navigation:

```typescript
// Inside IDEPage — add alongside existing setTestResults call
const handleTestResults = (results: { passed: boolean }[] | null) => {
  setTestResults(results);
  if (results && results.length > 0 && results.every(r => r.passed) && nextUrl) {
    const timer = setTimeout(() => router.push(nextUrl), 2000);
    // store timer ref for cleanup if lesson changes mid-countdown
  }
};
```

Pass `handleTestResults` to `<RightPanel onTestResults={handleTestResults} />` instead of `setTestResults` directly.

Clean up the timer in the `useEffect` that resets on `lessonId` change (already exists at line 55-57 in IDEPage).

### Pattern: End-of-Module "Ver Resumo" Button

`nextUrl === null` already means last lesson in last module. Pass this condition to Topbar:

```typescript
// Topbar receives: isLastLesson = (nextUrl === null)
// Render "Ver Resumo →" linking to /learning instead of disabled button
{nextUrl ? (
  <Link href={nextUrl} className={...}>Próximo →</Link>
) : (
  <Link href="/learning" className={`${styles.navBtn} ${styles.navBtnNext}`}>Ver Resumo →</Link>
)}
```

This replaces the disabled button — on the last lesson "Ver Resumo" is always clickable.

### Lesson Data Shape (existing, verified)

```typescript
// Source: lib/curriculum.ts (verified)
export interface Lesson {
  id: string;           // "l1" through "l10"
  title: string;        // pt-BR
  description: string;  // concept explanation, pt-BR
  exampleCode?: string; // REQUIRED per D-05 — show concept in use
  taskDescription: string; // what the learner must build, pt-BR
  hint: string;         // markdown hint, pt-BR
  testCases: TestCase[]; // 2 (simple) or 4–5 (complex) per D-06
  defaultCode: string;  // starter scaffold
}
```

### Proposed 10-Lesson Outline for "Variáveis & Tipos"

All content authored in Brazilian Portuguese per D-07. Complexity increases progressively.

| # | ID | Title | Concept | Test Cases |
|---|-----|-------|---------|-----------|
| 1 | l1 | Declarando com `let` | Declare a variable with `let`, assign a value | 2 |
| 2 | l2 | Declarando com `const` | Declare a constant, understand immutability | 2 |
| 3 | l3 | Tipos primitivos: string | String literals, quote styles | 2 |
| 4 | l4 | Tipos primitivos: number | Integer and float, basic arithmetic | 2 |
| 5 | l5 | Tipos primitivos: boolean | `true`/`false` literals | 2 |
| 6 | l6 | O operador `typeof` | Identify type of a value using `typeof` | 3 |
| 7 | l7 | Concatenação de strings | `+` operator with strings, template literals | 3 |
| 8 | l8 | Conversão de tipos: string → number | `Number()`, `parseInt()`, `parseFloat()` | 4 |
| 9 | l9 | Conversão de tipos: number → string | `String()`, `.toString()` | 4 |
| 10 | l10 | Coerção implícita | `==` vs `===`, `"5" + 1`, `"5" - 1` edge cases | 5 |

[ASSUMED] — Specific lesson content (exercise text, test cases, defaultCode) to be authored by Claude at implementation time. The outline above is a proposal within the discretion area.

### Anti-Patterns to Avoid

- **Blocking navigation in auto-advance:** Do not call `router.push` synchronously in `onTestResults` — it interrupts the "all tests passed" UI feedback. Always use `setTimeout(..., 2000)`.
- **Forgetting timer cleanup:** If the user manually clicks "Próximo" before the 2-second timer fires, the timer should be cleared to avoid double-navigation. Store the timer ref in `useRef` and clear it in the `lessonId` cleanup `useEffect`.
- **`var` vs `let` in lesson content:** Teach `var` in historical context only; prefer `let`/`const` as the recommended modern approach per D-04 scope.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead |
|---------|-------------|-------------|
| Auto-advance timer | Custom event system | `setTimeout` + `useRef` for cleanup |
| Navigation | Custom history push | `useRouter().push()` from `next/navigation` (already imported) |
| Test execution | Re-implement sandbox | Existing `sandboxWorker.js` + `RightPanel` — already works |
| Progress tracking | New localStorage logic | `markLessonCompleted` from `ProgressContext` — already wired in RightPanel |

---

## Common Pitfalls

### Pitfall 1: Timer Not Cleared on Lesson Change
**What goes wrong:** User passes all tests on lesson 3, auto-advance timer fires 2s later. Meanwhile user manually clicked next to lesson 4. Timer fires and pushes to lesson 4 again — double navigation or unexpected jump.
**Why it happens:** `setTimeout` callback closes over `nextUrl` at the time it was created.
**How to avoid:** Store timer ID in `useRef<ReturnType<typeof setTimeout> | null>`. In the `useEffect` that depends on `lessonId` (already at IDEPage line 55-57), call `clearTimeout(timerRef.current)`.
**Warning signs:** In development, double navigation to the same lesson on the URL bar.

### Pitfall 2: `exampleCode` Is Optional in Interface but Required by D-05
**What goes wrong:** TypeScript allows omitting `exampleCode` since the field is `exampleCode?: string`. A lesson accidentally missing it will still compile.
**Why it happens:** Optional field typing.
**How to avoid:** During authoring, treat `exampleCode` as required. Code review should flag any lesson missing it.

### Pitfall 3: Lesson IDs Must Stay Stable
**What goes wrong:** Renaming `l1` to `l01` or re-ordering lessons breaks `localStorage` progress keys and existing deep links.
**Why it happens:** `ProgressContext` stores lesson IDs as strings. If IDs change, previously completed lessons no longer match.
**How to avoid:** Use `l1`–`l10` and do not renumber. If a lesson is removed, leave its ID tombstoned (or just don't remove it).

### Pitfall 4: UAT Tests Navigate to `/learning/m1/l1`
**What goes wrong:** If Module 1's first lesson is no longer `l1`, UAT test 3 (`page.goto('/learning/m1/l1')`) will hit the 404-redirect to `/learning`.
**Why it happens:** Tests hardcode the lesson ID.
**How to avoid:** Keep the first lesson ID as `l1`. The proposed outline already does this.

---

## Code Examples

### Auto-advance wiring in IDEPage (pattern)
```typescript
// Source: verified code structure from app/learning/[moduleId]/[lessonId]/page.tsx
const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

// Clear timer when lesson changes
useEffect(() => {
  setTestResults(null);
  if (advanceTimerRef.current) {
    clearTimeout(advanceTimerRef.current);
    advanceTimerRef.current = null;
  }
}, [lessonId]);

const handleTestResults = (results: { passed: boolean; error?: string }[] | null) => {
  setTestResults(results);
  const allPassed = results && results.length > 0 && results.every(r => r.passed);
  if (allPassed && nextUrl) {
    advanceTimerRef.current = setTimeout(() => {
      router.push(nextUrl);
    }, 2000);
  }
};
```

### End-of-module Topbar button (pattern)
```typescript
// Source: verified structure from components/ide/Topbar.tsx
// Replace the disabled button branch when nextUrl is null:
{nextUrl ? (
  <Link href={nextUrl} className={`${styles.navBtn} ${styles.navBtnNext}`}>
    Próximo →
  </Link>
) : (
  <Link href="/learning" className={`${styles.navBtn} ${styles.navBtnNext}`}>
    Ver Resumo →
  </Link>
)}
```

---

## Runtime State Inventory

Not applicable — this is a content authoring + behavior wiring phase with no renames or migrations.

---

## Environment Availability

Step 2.6: SKIPPED — phase is code/config changes only. No new external dependencies.

---

## Validation Architecture

`workflow.nyquist_validation` is explicitly `false` in `.planning/config.json` — this section is omitted per instructions.

---

## Security Domain

No authentication, no server-side data, no user input that reaches a backend. Phase is client-only content authoring. ASVS V5 (input validation) is partially relevant: test case evaluation runs in the sandboxed Web Worker already in place from Phase 3. No new attack surface introduced.

---

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | 10-lesson outline (titles, progression) | Proposed Outline table | Claude authors the actual content — outline is a starting proposal, not locked. Planner should treat lesson content as discretionary. |
| A2 | UAT tests 3 & 4 will pass once `l1`–`l10` exist with valid content | Common Pitfalls / UAT | If Playwright tests have a different assertion we haven't read (they are not yet written for phase 4), they may need updating. |

---

## Open Questions

1. **Should old l1/l2 (Funções, Condicionais) be preserved as a separate Module 2?**
   - What we know: CONTEXT.md D-03 says "restructure curriculum so Module 1 = Variáveis & Tipos" and CONTEXT.md discretion says "whether to keep l1/l2 as separate module or fold into Module 1."
   - What's unclear: Whether the planner should add a Module 2 with the old lessons or simply discard them.
   - Recommendation: Discard them for now (they are infrastructure placeholders). The Conditionals and Functions topics are explicitly deferred in CONTEXT.md.

2. **Auto-advance on last lesson?**
   - When the last lesson's tests pass, `nextUrl` is `null`. The auto-advance code as proposed will not fire (condition `allPassed && nextUrl`). The user must manually click "Ver Resumo".
   - This is the cleanest UX — no phantom navigation to the overview on lesson completion.
   - Recommendation: Leave as-is. The "Ver Resumo" button is prominent and the learner has clear agency.

---

## Sources

### Primary (HIGH confidence)
- `lib/curriculum.ts` — Verified Lesson/Module interface and existing data
- `app/learning/[moduleId]/[lessonId]/page.tsx` — Verified routing logic, prevUrl/nextUrl computation
- `components/ide/Topbar.tsx` — Verified current button rendering
- `components/ide/RightPanel.tsx` — Verified onTestResults callback and markLessonCompleted call
- `context/ProgressContext.tsx` — Verified isLessonCompleted / markLessonCompleted API
- `node_modules/next/dist/docs/index.md` — Next.js 16.2.4 local docs (AI agent hint for instant navigation)
- `.planning/config.json` — Verified nyquist_validation: false

### Secondary (MEDIUM confidence)
- `tests/sandbox.spec.ts` — Verified UAT test harness navigates to `/learning/m1/l1`

---

## Metadata

**Confidence breakdown:**
- Data layer / content authoring: HIGH — interface is fully defined and verified
- Auto-advance wiring: HIGH — pattern is standard React (useRef + setTimeout + useRouter)
- UAT pass prediction: MEDIUM — tests are pending, pattern matches but not run against new curriculum yet

**Research date:** 2026-04-25
**Valid until:** 2026-05-25 (stable stack)
