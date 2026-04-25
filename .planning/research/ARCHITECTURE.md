# Architecture Research — JSLab Next.js Rebuild

**Researched:** 2026-04-25
**Domain:** Browser-based coding education platform (Next.js + React)
**Confidence:** HIGH (design patterns), MEDIUM (exact library APIs — tagged [ASSUMED] where unverified this session)

---

## Summary

JSLab is rebuilding a working static-HTML prototype into a component-based Next.js application.
The prototype already validates the UX: split-pane layout, inline tests, `contenteditable` editor,
`new Function()` execution, and localStorage persistence. The rebuild is about decoupling content
from code so the curriculum can grow independently.

The three hard problems in this rebuild are:

1. **Safe code execution** — `new Function()` has no timeout. Infinite loops hang the tab. The
   solution is a Web Worker with a `setTimeout` kill switch. This is the single highest-risk
   piece of the build; it must be solved before anything else depends on the execution layer.
2. **Generalized test runner** — the prototype hardcodes `{soma, multiplica}` exports. The data
   model needs a way to express "run these test cases against these exported names" without
   the test logic knowing which exercise it's running.
3. **Exercise data model** — all other UI components are wrappers around this model. Design it
   first; everything else is rendered from it.

**Primary recommendation:** Build in this order — data model → Web Worker executor → test runner →
CodeMirror integration → exercise page → progress/navigation layer. Never let UI code touch
exercise content directly; route everything through the data model.

---

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Exercise content (instructions, code, tests) | Data layer (JSON/TS files) | — | Decoupled from UI so curriculum can grow without component changes |
| Code execution sandbox | Web Worker (browser) | — | Isolation from main thread; timeout kill is impossible in main thread |
| Test runner | Client component (React) | Web Worker | Orchestrates executor calls; renders pass/fail state |
| Progress persistence | Client component (hook) | localStorage | No server; all state is client-local |
| Editor (CodeMirror) | Client component | — | DOM-dependent; cannot SSR |
| Page routing (topic/exercise) | Next.js App Router | — | File-system routes handle topic and exercise navigation |
| Static content rendering (instructions) | Server component (RSC) | — | Instructions are static; no interactivity needed |

---

## 1. Exercise Data Model

Every exercise is a self-contained content unit. The component layer never constructs or mutates
exercise content — it only reads it.

### Exercise type

```typescript
// src/data/types.ts

export type Difficulty = 'iniciante' | 'intermediario' | 'avancado';

export interface TestCase {
  /** Human-readable description shown in the Tests tab (pt-BR) */
  description: string;
  /** The actual assertion. Receives the exports object returned by user code. */
  assertion: (exports: Record<string, unknown>) => boolean;
  /**
   * Optional: if the test throws rather than returns false, the runner
   * catches the error and marks the test failed — no extra config needed.
   */
}

export interface Exercise {
  /** Stable identifier, kebab-case. e.g. "funcoes-basicas-01" */
  id: string;
  /** 1-based position within the parent topic */
  order: number;
  /** Display title (pt-BR) */
  title: string;
  /** Module badge text, e.g. "Módulo 01" */
  moduleBadge: string;
  difficulty: Difficulty;
  /** Prose explanation shown in the Lição tab. May contain inline HTML for
   *  <code> snippets. Keep it short — this is a task description, not a tutorial. */
  instructions: string;
  /** Code example block shown above the task. Plain text, syntax-highlighted by CSS. */
  conceptExample?: string;
  /** The task statement (pt-BR). What the learner must implement. */
  task: string;
  /** Pre-filled code in the editor on first open */
  starterCode: string;
  /** Canonical correct solution (used by the test runner to verify tests are
   *  well-formed during development; never shown to the learner in v1) */
  solution: string;
  /** Names the user code must export. The executor extracts these from the
   *  return value. e.g. ["soma", "multiplica"] */
  exports: string[];
  /** Ordered list of test cases */
  tests: TestCase[];
  /** Optional hint revealed on demand (pt-BR) */
  hint?: string;
}
```

### Topic type

```typescript
export interface Topic {
  /** Stable identifier, kebab-case. e.g. "funcoes-basicas" */
  id: string;
  /** Display title (pt-BR) */
  title: string;
  /** Short description for the topic card on the landing page */
  description: string;
  /** Module number (1-based) */
  module: number;
  /** Ordered exercises. The order field on each exercise must match position. */
  exercises: Exercise[];
}
```

### Curriculum registry

```typescript
// src/data/curriculum.ts

import { Topic } from './types';
import { funcoes } from './topics/funcoes';
// ... one import per topic

export const CURRICULUM: Topic[] = [
  funcoes,
  // ...
];

/** O(1) lookups by id */
export const TOPIC_BY_ID = Object.fromEntries(
  CURRICULUM.map(t => [t.id, t])
);

export const EXERCISE_BY_ID = Object.fromEntries(
  CURRICULUM.flatMap(t => t.exercises.map(e => [e.id, e]))
);
```

### Individual topic file

```typescript
// src/data/topics/funcoes.ts

import { Topic } from '../types';

export const funcoes: Topic = {
  id: 'funcoes-basicas',
  title: 'Funções básicas',
  description: 'Aprenda a criar e usar funções em JavaScript.',
  module: 1,
  exercises: [
    {
      id: 'funcoes-basicas-01',
      order: 1,
      title: 'Funções básicas',
      moduleBadge: 'Módulo 01',
      difficulty: 'iniciante',
      instructions: 'Uma função é um bloco de código reutilizável...',
      task: 'Escreva uma função <code>soma</code> que recebe <code>a</code> e <code>b</code> e retorna a soma.',
      starterCode: `// Exercício 01 — Funções básicas\n\nfunction soma(a, b) {\n  // seu código aqui\n}`,
      solution: `function soma(a, b) { return a + b; }`,
      exports: ['soma'],
      tests: [
        { description: 'soma(2, 3) deve retornar 5',  assertion: ex => ex.soma(2, 3) === 5 },
        { description: 'soma(0, 0) deve retornar 0',  assertion: ex => ex.soma(0, 0) === 0 },
        { description: 'soma(-1, 1) deve retornar 0', assertion: ex => ex.soma(-1, 1) === 0 },
      ],
      hint: 'Use a palavra-chave return para retornar o valor calculado.',
    },
  ],
};
```

**Key design decisions:**
- `assertion` is a function, not a serialized string. This keeps test authoring in TypeScript
  with full type checking. The Web Worker approach below handles the serialization boundary.
- `exports` is explicit. The executor uses it to build the return statement dynamically; no
  exercise-specific code touches the executor.
- `solution` is in the data file. It is used in tests but never exposed in the UI. Having it
  co-located with the exercise makes authoring and debugging faster.

---

## 2. Test Runner Architecture

### The problem with `new Function()` in the main thread

The prototype uses `new Function('console', code + '\nreturn {soma, multiplica};')`. This works
but has two critical gaps:

1. An infinite loop (`while(true){}`) hangs the browser tab — there is no way to interrupt
   `new Function()` from outside once it starts.
2. The returned function names are hardcoded per exercise. The system cannot be generalized
   without a data-driven approach.

### Solution: Web Worker with timeout

```
User clicks "Executar"
  │
  ▼
useCodeRunner hook
  │  postMessage({ code, exports, tests })
  ▼
worker.ts  (separate thread)
  │
  ├─ setTimeout(killWorker, 5000)   ← infinite loop protection
  │
  ├─ new Function('console', code + '\nreturn { ' + exports.join(',') + ' };')
  │    └── fakeConsole captures console.log lines
  │
  ├─ run each test assertion against returned exports
  │
  └─ postMessage({ logs, results, error })
  │
  ▼
useCodeRunner receives result, updates React state
  │
  ▼
OutputPanel + TestList re-render
```

### Worker implementation

```typescript
// src/workers/runner.worker.ts
// [ASSUMED: Webpack/Next.js worker syntax — verify against Next.js docs for chosen version]

export type RunRequest = {
  code: string;
  exports: string[];
  /** Serialized test assertions: each is the function body as a string */
  testBodies: string[];
  testDescriptions: string[];
};

export type TestResult = {
  description: string;
  passed: boolean;
  error?: string;
};

export type RunResponse =
  | { status: 'ok'; logs: string[]; results: TestResult[] }
  | { status: 'error'; message: string }
  | { status: 'timeout' };

self.onmessage = (e: MessageEvent<RunRequest>) => {
  const { code, exports, testBodies, testDescriptions } = e.data;

  const killTimer = setTimeout(() => {
    self.postMessage({ status: 'timeout' } satisfies RunResponse);
    self.close();
  }, 5000);

  const logs: string[] = [];
  const fakeConsole = {
    log: (...args: unknown[]) => logs.push(args.map(String).join(' ')),
    error: (...args: unknown[]) => logs.push('[erro] ' + args.map(String).join(' ')),
    warn: (...args: unknown[]) => logs.push('[aviso] ' + args.map(String).join(' ')),
  };

  let userExports: Record<string, unknown> = {};
  try {
    const returnStatement = 'return { ' + exports.join(', ') + ' };';
    const fn = new Function('console', code + '\n' + returnStatement);
    userExports = fn(fakeConsole) ?? {};
  } catch (err: unknown) {
    clearTimeout(killTimer);
    self.postMessage({
      status: 'error',
      message: err instanceof Error ? err.message : String(err),
    } satisfies RunResponse);
    return;
  }

  const results: TestResult[] = testBodies.map((body, i) => {
    try {
      // Reconstruct the assertion function from its serialized body
      const assertFn = new Function('ex', body);
      const passed = Boolean(assertFn(userExports));
      return { description: testDescriptions[i], passed };
    } catch (err: unknown) {
      return {
        description: testDescriptions[i],
        passed: false,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  });

  clearTimeout(killTimer);
  self.postMessage({ status: 'ok', logs, results } satisfies RunResponse);
};
```

### Serializing test assertions across the Worker boundary

The `assertion` function in the data model cannot be transferred to a Worker as a function
object (Workers communicate via structured clone, which does not transfer functions). The
serialization strategy:

```typescript
// src/lib/serializeTests.ts

import { TestCase } from '@/data/types';

/**
 * Extract the function body as a string so it can be reconstructed inside the
 * Worker with `new Function('ex', body)`.
 *
 * The test author writes:  assertion: ex => ex.soma(2, 3) === 5
 * We serialize it as:      "return (ex => ex.soma(2, 3) === 5)(ex)"
 * Then reconstruct:        new Function('ex', "return (ex => ex.soma(2, 3) === 5)(ex)")
 *
 * This pattern is safe because the assertions are authored code, not user input.
 */
export function serializeTests(tests: TestCase[]): {
  testBodies: string[];
  testDescriptions: string[];
} {
  return {
    testBodies: tests.map(t => `return (${t.assertion.toString()})(ex)`),
    testDescriptions: tests.map(t => t.description),
  };
}
```

### React hook

```typescript
// src/hooks/useCodeRunner.ts

import { useState, useRef, useCallback } from 'react';
import { Exercise } from '@/data/types';
import { serializeTests } from '@/lib/serializeTests';
import { RunResponse } from '@/workers/runner.worker';

export type RunnerState =
  | { status: 'idle' }
  | { status: 'running' }
  | { status: 'done'; logs: string[]; results: { description: string; passed: boolean; error?: string }[] }
  | { status: 'error'; message: string }
  | { status: 'timeout' };

export function useCodeRunner(exercise: Exercise) {
  const [state, setState] = useState<RunnerState>({ status: 'idle' });
  const workerRef = useRef<Worker | null>(null);

  const run = useCallback((code: string) => {
    // Terminate any in-flight run
    workerRef.current?.terminate();

    setState({ status: 'running' });

    // [ASSUMED: Next.js worker instantiation syntax — verify for chosen version]
    const worker = new Worker(new URL('../workers/runner.worker.ts', import.meta.url));
    workerRef.current = worker;

    const { testBodies, testDescriptions } = serializeTests(exercise.tests);

    worker.postMessage({
      code,
      exports: exercise.exports,
      testBodies,
      testDescriptions,
    });

    worker.onmessage = (e: MessageEvent<RunResponse>) => {
      setState(e.data);
      worker.terminate();
    };

    worker.onerror = (err) => {
      setState({ status: 'error', message: err.message });
      worker.terminate();
    };
  }, [exercise]);

  return { state, run };
}
```

---

## 3. Topic / Curriculum Structure

### URL design

```
/                          → landing (topic grid)
/topico/[topicId]          → topic overview (exercise list with completion badges)
/topico/[topicId]/[order]  → exercise screen (1-based)
```

Using `order` (integer) in the URL rather than `exerciseId` keeps URLs short and stable for
the learner. The route handler resolves to the exercise by looking up `topic.exercises[order - 1]`.

### Routing conventions

```
src/app/
├── page.tsx                          # Landing — topic grid
├── topico/
│   └── [topicId]/
│       ├── page.tsx                  # Topic overview
│       └── [order]/
│           └── page.tsx              # Exercise screen
```

### Static generation

Since all content is in TypeScript data files, all routes can be statically generated at build
time with `generateStaticParams`:

```typescript
// src/app/topico/[topicId]/[order]/page.tsx

import { CURRICULUM } from '@/data/curriculum';

export function generateStaticParams() {
  return CURRICULUM.flatMap(topic =>
    topic.exercises.map(ex => ({
      topicId: topic.id,
      order: String(ex.order),
    }))
  );
}
```

This means the Next.js output can be served from any static host (Vercel, GitHub Pages, etc.)
with no server runtime — matching the "no backend for v1" constraint.

---

## 4. Progress State Shape

### What to store

Progress is the only user-generated state. It lives in `localStorage` under a single versioned
key to allow migration if the schema changes.

```typescript
// src/lib/progress.ts

export const PROGRESS_KEY = 'jslab-progress-v1';

/** One entry per exercise the user has interacted with */
export interface ExerciseProgress {
  /** ISO timestamp of first completion, undefined if not yet completed */
  completedAt?: string;
  /** The last code the user typed, even if not yet passing */
  lastCode?: string;
}

export interface ProgressStore {
  /** schemaVersion lets us detect stale data during future migrations */
  schemaVersion: 1;
  /**
   * Nested: topicId -> exerciseId -> ExerciseProgress
   * e.g. { "funcoes-basicas": { "funcoes-basicas-01": { completedAt: "..." } } }
   */
  topics: Record<string, Record<string, ExerciseProgress>>;
}

export function loadProgress(): ProgressStore {
  if (typeof window === 'undefined') return emptyStore();
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw) as ProgressStore;
    if (parsed.schemaVersion !== 1) return emptyStore(); // future: migration
    return parsed;
  } catch {
    return emptyStore();
  }
}

export function saveProgress(store: ProgressStore): void {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(store));
}

function emptyStore(): ProgressStore {
  return { schemaVersion: 1, topics: {} };
}
```

### React hook

```typescript
// src/hooks/useProgress.ts

import { useState, useCallback } from 'react';
import { loadProgress, saveProgress, ProgressStore, ExerciseProgress } from '@/lib/progress';

export function useProgress() {
  const [store, setStore] = useState<ProgressStore>(() => loadProgress());

  const getExerciseProgress = useCallback(
    (topicId: string, exerciseId: string): ExerciseProgress =>
      store.topics[topicId]?.[exerciseId] ?? {},
    [store]
  );

  const markCompleted = useCallback((topicId: string, exerciseId: string) => {
    setStore(prev => {
      const next: ProgressStore = {
        ...prev,
        topics: {
          ...prev.topics,
          [topicId]: {
            ...prev.topics[topicId],
            [exerciseId]: {
              ...prev.topics[topicId]?.[exerciseId],
              completedAt: new Date().toISOString(),
            },
          },
        },
      };
      saveProgress(next);
      return next;
    });
  }, []);

  const saveCode = useCallback((topicId: string, exerciseId: string, code: string) => {
    setStore(prev => {
      const next: ProgressStore = {
        ...prev,
        topics: {
          ...prev.topics,
          [topicId]: {
            ...prev.topics[topicId],
            [exerciseId]: {
              ...prev.topics[topicId]?.[exerciseId],
              lastCode: code,
            },
          },
        },
      };
      saveProgress(next);
      return next;
    });
  }, []);

  const topicCompletionRatio = useCallback(
    (topicId: string, totalExercises: number): number => {
      const completed = Object.values(store.topics[topicId] ?? {}).filter(
        e => e.completedAt != null
      ).length;
      return totalExercises === 0 ? 0 : completed / totalExercises;
    },
    [store]
  );

  return { getExerciseProgress, markCompleted, saveCode, topicCompletionRatio };
}
```

### Design notes

- `lastCode` is debounce-saved as the user types (every ~1 second of inactivity), so the
  editor always restores to where they left off — matching the prototype behaviour.
- `completedAt` is a timestamp rather than a boolean so future analytics (time-to-completion
  histograms, etc.) are possible without a schema migration.
- Progress is stored at the root of the app with React Context if multiple components need it,
  or passed via props in the simpler case where only the exercise page reads it.

---

## 5. Component Boundaries

### Data flow through the exercise screen

```
ExercisePage  (server component — receives topic/exercise from data layer)
│
├── TopBar  (client — prev/next buttons, progress bar)
│    └── reads: topicId, order, totalExercises, completedCount
│
├── SplitPane  (client — manages resize drag state)
│    ├── LeftPanel  (client — tab state: Lição | Testes)
│    │    ├── LessonTab  (server — renders static instructions HTML)
│    │    │    ├── LessonMeta  (badges)
│    │    │    ├── ConceptBlock  (example code, syntax-highlighted)
│    │    │    ├── TaskBlock  (the task description)
│    │    │    └── HintToggle  (client — show/hide hint)
│    │    └── TestsTab  (client — renders TestList with live results)
│    │         └── TestList  (list of TestCase rows, pass/fail icons)
│    │
│    └── RightPanel  (client — owns code state, calls runner)
│         ├── IdeHeader  (file tab name, reset/clear/run buttons)
│         ├── CodeMirrorEditor  (client — wraps CodeMirror 6)
│         ├── SuccessToast  (client — visible when all tests pass)
│         └── OutputPanel  (client — renders logs + test summary)
```

### Component responsibilities (summary table)

| Component | Type | Owns | Receives |
|-----------|------|------|----------|
| `ExercisePage` | Server | — | exercise, topic from data layer |
| `TopBar` | Client | — | topicId, order, total, completedCount |
| `SplitPane` | Client | panelWidth (drag state) | children |
| `LessonTab` | Server | — | exercise.instructions, task, hint |
| `HintToggle` | Client | hintVisible | hint text |
| `TestsTab` | Client | — | tests[], runResults |
| `CodeMirrorEditor` | Client | — (CodeMirror manages its own DOM state) | initialCode, onChange |
| `RightPanel` | Client | code, runnerState | exercise (for exports + tests) |
| `OutputPanel` | Client | — | logs[], runnerState |
| `SuccessToast` | Client | — | allPassed: boolean |

### Why `RightPanel` is the orchestrator

`RightPanel` is the right level of ownership because it is the only component that needs
both the current code (to run it) and the exercise metadata (to know what to test). It passes
results down to `OutputPanel` and `TestsTab` as props. This avoids lifting code state all the
way to `ExercisePage`.

### CodeMirror integration pattern

```typescript
// src/components/CodeMirrorEditor.tsx
'use client';

import { useEffect, useRef } from 'react';
// [ASSUMED: package names and import paths — verify against @codemirror/view docs]
import { EditorView, basicSetup } from 'codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { oneDark } from '@codemirror/theme-one-dark';

interface Props {
  initialCode: string;
  onChange: (code: string) => void;
}

export function CodeMirrorEditor({ initialCode, onChange }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const view = new EditorView({
      doc: initialCode,
      extensions: [
        basicSetup,
        javascript(),
        oneDark,
        EditorView.updateListener.of(update => {
          if (update.docChanged) {
            onChange(update.state.doc.toString());
          }
        }),
      ],
      parent: containerRef.current,
    });

    viewRef.current = view;
    return () => view.destroy();
    // initialCode intentionally excluded from deps — CodeMirror owns doc state after mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={containerRef} style={{ height: '100%' }} />;
}
```

The `CodeMirrorEditor` mounts once. External code resets (reset button, exercise navigation)
are applied via an imperative dispatch rather than re-mounting:

```typescript
// Resetting the editor from RightPanel when exercise changes or reset is clicked
viewRef.current?.dispatch({
  changes: { from: 0, to: view.state.doc.length, insert: newCode },
});
```

---

## 6. Build Order (Dependency Graph)

The following order ensures each layer is testable before the layer above it builds on top.

```
Phase 1 — Foundation (nothing depends on anything else)
  1a. Data types (src/data/types.ts)
  1b. Curriculum data for 1 topic, 3–5 exercises (src/data/topics/funcoes.ts)
  1c. Curriculum registry (src/data/curriculum.ts)

Phase 2 — Execution layer (depends on: nothing except browser APIs)
  2a. Web Worker (src/workers/runner.worker.ts)
  2b. Test serializer (src/lib/serializeTests.ts)
  2c. useCodeRunner hook (src/hooks/useCodeRunner.ts)
  — Manual verification: open a blank HTML page, run the worker against a known exercise

Phase 3 — Progress layer (depends on: data types)
  3a. Progress store (src/lib/progress.ts)
  3b. useProgress hook (src/hooks/useProgress.ts)

Phase 4 — Editor integration (depends on: nothing except CodeMirror)
  4a. CodeMirrorEditor component
  — Manual verification: editor renders, onChange fires, reset works imperatively

Phase 5 — Exercise screen (depends on: 1, 2, 3, 4)
  5a. RightPanel (editor + runner + output)
  5b. LeftPanel (lesson + tests tab)
  5c. SplitPane (drag-resize)
  5d. TopBar (navigation + progress bar)
  5e. ExercisePage wires everything together

Phase 6 — Navigation and topic overview (depends on: 1, 3, 5)
  6a. Topic overview page
  6b. Landing page topic grid
  6c. generateStaticParams for all routes
```

**Critical path:** Phase 2 is the highest-risk item. If Web Worker execution is not working
with timeout protection, nothing else matters. Prove it works in isolation before wiring it
to the React layer.

---

## 7. Common Pitfalls

### Pitfall 1: Infinite loop hangs the tab
**What goes wrong:** User writes `while(true){}`. With `new Function()` in the main thread,
the browser freezes. The only recovery is a hard tab reload, losing unsaved work.
**Prevention:** Always run user code inside a Web Worker. The Worker can be `.terminate()`d
from outside, which the main thread does after a 5 second timeout.
**Warning signs:** If execution logic is ever placed outside a Worker, this is the red flag.

### Pitfall 2: Test assertions not transferable to Worker
**What goes wrong:** Passing `exercise.tests` directly to `worker.postMessage()` silently
drops the `assertion` functions because `structuredClone` (which powers `postMessage`) cannot
clone function objects. The Worker receives tests with `assertion: undefined`.
**Prevention:** Serialize assertions to strings before posting (see `serializeTests` above).
Deserialize inside the Worker with `new Function`.
**Warning signs:** Tests always pass or always fail with no error — likely the assertion is
`undefined` and the Worker is returning a falsy value.

### Pitfall 3: CodeMirror re-mounting on every render
**What goes wrong:** Placing `new EditorView(...)` directly in the render body (or in a
`useEffect` with unstable deps) destroys and re-creates the editor on every keystroke,
causing cursor jumping and lost undo history.
**Prevention:** The `useEffect` that mounts CodeMirror must run exactly once (empty or
deliberately restricted dep array). Use imperative dispatch for programmatic code changes.
**Warning signs:** Typing causes the cursor to jump to end; undo history is lost after a
second keystroke.

### Pitfall 4: localStorage access during SSR
**What goes wrong:** Next.js renders pages on the server. `window` and `localStorage` do not
exist in the Node.js environment. Reading `localStorage` at module level or in a server
component throws `ReferenceError: window is not defined`.
**Prevention:** Gate all `localStorage` access behind `typeof window !== 'undefined'` or
place it inside a `useEffect` (which only runs client-side). The `loadProgress()` function
above demonstrates the correct pattern.
**Warning signs:** Build errors or server-side render failures mentioning `window` or
`localStorage`.

### Pitfall 5: Exercise content coupled to export names
**What goes wrong:** The prototype hardcodes `return {soma, multiplica}` in the executor.
Adding a new exercise requires modifying executor code, not just adding a data file.
**Prevention:** The `Exercise.exports` array drives the return statement dynamically. The
executor never knows the exercise it's running.
**Warning signs:** Any executor code that contains a specific function name like `soma` or
`multiplica`.

### Pitfall 6: Progress key collisions across schema versions
**What goes wrong:** Changing the progress data shape without versioning causes old
`localStorage` data to be read as new-format, producing runtime errors or silent data loss.
**Prevention:** Include `schemaVersion` in the stored object. Check it on load; return an
empty store (and optionally migrate) if the version doesn't match.
**Warning signs:** Errors after deploying a data model change that users experienced after
they had already used the old version.

---

## 8. State of the Art — Relevant Patterns

| Old Approach (prototype) | Next.js Approach | Impact |
|--------------------------|-----------------|--------|
| `contenteditable` editor | CodeMirror 6 | Correct Tab handling, undo, syntax highlighting, no paste bugs |
| `new Function()` main thread | Web Worker + timeout | Infinite loop protection, non-blocking UI |
| Hardcoded exercise content | TypeScript data files | Curriculum grows without component changes |
| `localStorage` key per exercise | Single versioned store | Manageable migration path, consistent reads |
| Static HTML pages | Next.js static export | Component reuse, routing, TypeScript safety |

---

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Web Worker instantiation via `new Worker(new URL(..., import.meta.url))` works in Next.js | Test Runner | Build may require Next.js worker config (`next.config.js` webpack customization) |
| A2 | `@codemirror/view`, `codemirror`, `@codemirror/lang-javascript` are the correct package names for CodeMirror 6 | Component Boundaries | Wrong install command; need to verify against npm registry |
| A3 | `@codemirror/theme-one-dark` exists as a separate package | Component Boundaries | May need a different dark theme package |
| A4 | `generateStaticParams` is the correct App Router API for static param generation | Topic Structure | Could be `getStaticPaths` if using Pages Router |
| A5 | `basicSetup` is exported from the top-level `codemirror` package | Component Boundaries | May need to import from `@codemirror/basic-setup` |

All A1–A5 should be verified against official docs before implementation begins.

---

## Sources

### Primary (HIGH confidence — derived from project files)
- `/Users/gabriel/Code/github.com/learn-by-doing/public/learning.html` — prototype execution model, test structure, UI layout
- `/Users/gabriel/Code/github.com/learn-by-doing/.planning/PROJECT.md` — requirements, constraints, stack decisions
- `/Users/gabriel/Code/github.com/learn-by-doing/.planning/codebase/ARCHITECTURE.md` — prototype scalability gaps

### Secondary (MEDIUM confidence — training knowledge, patterns widely documented)
- Web Worker + `postMessage` + `terminate()` for sandboxed execution — standard browser API pattern
- `structuredClone` restriction on functions — specified in HTML Living Standard
- CodeMirror 6 imperative dispatch pattern — documented in CodeMirror 6 official guide [ASSUMED: current as of training cutoff]
- Next.js App Router `generateStaticParams` — documented in Next.js App Router docs [ASSUMED: current for Next.js 14+]

### Tertiary (LOW confidence — verify before use)
- Specific CodeMirror 6 package names and import paths (A2, A3, A5 above)
- Next.js Web Worker webpack config requirements (A1 above)
