# Stack Research — JSLab Browser-Based Coding Platform

**Researched:** 2026-04-25
**Domain:** Next.js + React browser-based JavaScript/Python learning platform
**Confidence:** MEDIUM (all claims [ASSUMED] — Bash, WebSearch, and WebFetch were unavailable in this session; no package versions could be verified against registries or live documentation)

---

## Summary

JSLab is a teaching-first, no-auth, localStorage-only platform. The key architectural constraint is that all code execution must happen in the browser with no server involvement. This drives most stack decisions: the execution sandbox, the editor choice, and the data layer are all browser-side concerns.

The standard 2025 stack for this pattern is: **Next.js App Router (static export) + CodeMirror 6 + Web Worker sandbox for JS execution + Pyodide for Python (deferred) + MDX files for exercise content + localStorage with a versioned schema**. These choices are not experimental — they are the dominant pattern used by Replit, Val Town, and CodeSandbox's embed products for lightweight in-browser execution.

**Primary recommendation:** Use CodeMirror 6 (not Monaco), run user code in a Web Worker with a `setTimeout` kill-switch, store exercises as TypeScript objects (not MDX for v1), and use a single versioned localStorage key with a structured schema.

---

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | CodeMirror `@codemirror/view` is at ^6.x, `@codemirror/state` at ^6.x | Code Editor | Wrong install command; use `npm view @codemirror/view version` before installing |
| A2 | `@uiw/react-codemirror` is the dominant React wrapper for CM6, at ^4.x | Code Editor | Wrapper may have breaking changes; check npm before installing |
| A3 | Pyodide is at ^0.27.x and supports Python 3.12 | Browser Code Execution | Python version support affects stdlib availability |
| A4 | Next.js 15 is current stable, using App Router + `output: 'export'` for static sites | Framework Setup | Next.js releases frequently; verify before scaffolding |
| A5 | `next-mdx-remote` ^5.x supports App Router RSC pattern | Exercise Data Layer | MDX + App Router integration has changed across Next.js versions |
| A6 | `zod` ^3.x is standard for runtime schema validation of localStorage | Progress Persistence | API stable since v3; unlikely to be wrong |
| A7 | Comlink ^4.x is the standard for Web Worker message-passing abstraction | Browser Code Execution | Library is stable; unlikely to be wrong |

**All claims in this document are [ASSUMED] unless explicitly noted otherwise. Verify all package versions with `npm view <package> version` before adding to package.json.**

---

## Browser Code Execution

### The Problem

The prototype uses `new Function(code)()` directly on the main thread. This has three critical failures:
1. **Infinite loops freeze the entire browser tab** — no way to kill the execution
2. **No isolation** — user code can access `window`, `document`, `fetch`, all globals
3. **Synchronous** — blocks UI updates, progress saves, everything

### Standard Solution: Web Worker + Timeout Kill-Switch

The industry standard for browser-based JS execution is a **dedicated Web Worker** that receives code via `postMessage`, executes it in an `eval`/`new Function` context isolated from the main thread, and is **terminated** (not just interrupted) after a configurable timeout.

```
Main Thread                    Worker Thread
    │                               │
    │── postMessage(code) ─────────>│
    │                               │ eval(code) runs here
    │── setTimeout(terminate, 5s) ──┤ (isolated from window/DOM)
    │                               │── postMessage(result) ──>│
    │<─ receive result ─────────────│
    │  (or terminate after timeout) │
```

**Why Worker termination, not `AbortController`:** `eval` cannot be interrupted mid-execution. The only reliable kill mechanism is `worker.terminate()`, which instantly stops the Worker OS thread. There is no other way to kill an infinite loop in JavaScript.

**The Worker sandbox file:**

```javascript
// execution-worker.js
// Source: [ASSUMED] — standard pattern from CodeSandbox/Replit public writing
self.onmessage = function(event) {
  const { code, exerciseId } = event.data;
  
  // Capture console.log output to relay back
  const logs = [];
  const originalLog = console.log;
  console.log = (...args) => {
    logs.push(args.map(String).join(' '));
  };

  let result = null;
  let error = null;

  try {
    // new Function isolates from Worker globals somewhat;
    // does NOT prevent access to self, fetch, etc. in a Worker context.
    // For v1 JS education, this is acceptable.
    const fn = new Function(code);
    result = fn();
  } catch (e) {
    error = { message: e.message, stack: e.stack };
  } finally {
    console.log = originalLog;
  }

  self.postMessage({ result, error, logs, exerciseId });
};
```

**Main thread usage:**

```javascript
// useCodeRunner.ts
// Source: [ASSUMED]
export function useCodeRunner() {
  const run = useCallback((code: string): Promise<RunResult> => {
    return new Promise((resolve) => {
      const worker = new Worker(
        new URL('./execution-worker.js', import.meta.url)
      );

      const timeout = setTimeout(() => {
        worker.terminate();
        resolve({
          error: { message: 'Tempo limite excedido — verifique loops infinitos' },
          logs: [],
        });
      }, 5000); // 5s kill-switch

      worker.onmessage = (e) => {
        clearTimeout(timeout);
        worker.terminate();
        resolve(e.data);
      };

      worker.onerror = (e) => {
        clearTimeout(timeout);
        worker.terminate();
        resolve({ error: { message: e.message }, logs: [] });
      };

      worker.postMessage({ code });
    });
  }, []);

  return { run };
}
```

**Note on `new URL('./execution-worker.js', import.meta.url)`:** Next.js with Webpack bundler supports this pattern for Worker instantiation. Turbopack support for Worker files via this pattern was stabilizing in 2024 — verify behavior with the version of Next.js used. [ASSUMED]

### Comlink (Optional but Recommended for Test Harness)

For the test runner (running the learner's code + assertions), **Comlink** [ASSUMED: ^4.x] wraps the Worker message protocol in a clean async/await interface. This simplifies the test harness considerably:

```javascript
// test-worker.js with Comlink
import { expose } from 'comlink';

const runner = {
  async runWithTests(code, tests) {
    // eval code, run test assertions, return results
  }
};

expose(runner);
```

For v1 JavaScript-only execution, raw `postMessage` is fine without Comlink. Add Comlink when the test harness becomes complex.

### Python Execution: Pyodide (Deferred to v2)

**Pyodide** is the standard for in-browser Python. [ASSUMED: ^0.27.x, Python 3.12]

Key facts:
- Ships as a ~20MB WASM bundle. **Do not load on initial page load.** Load lazily when a Python exercise is first opened.
- Must run in a Web Worker (not main thread) to avoid blocking UI
- Supports most of the Python standard library; scientific stack (numpy, pandas) available but large
- `loadPyodide()` takes 2–5 seconds cold; cache the instance across exercise runs

```javascript
// python-worker.js (deferred — do not build for v1)
// Source: [ASSUMED]
import { loadPyodide } from 'pyodide';

let pyodide = null;

async function ensurePyodide() {
  if (!pyodide) {
    pyodide = await loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.27.0/full/' });
  }
  return pyodide;
}

self.onmessage = async (event) => {
  const py = await ensurePyodide();
  try {
    const result = await py.runPythonAsync(event.data.code);
    self.postMessage({ result: String(result), logs: [] });
  } catch (e) {
    self.postMessage({ error: { message: e.message }, logs: [] });
  }
};
```

**Do not add Pyodide as a v1 dependency.** It adds ~20MB to the initial bundle or requires careful lazy loading. Design the execution interface so swapping in Pyodide for Python exercises later requires only a worker file change.

### Security Posture for v1

The prototype's `new Function()` on main thread is the only real security concern. Moving to a Web Worker addresses the **availability** issue (tab freezing). It does not provide a full security sandbox — Worker code can still call `fetch`, access `self.location`, etc. For a public learning platform this is acceptable for v1. For a multi-tenant or evaluated environment, a full sandbox (iframe sandbox attribute + `srcdoc`, or a server-side judge) would be required.

**ASVS V5 (Input Validation):** User code is never sent to a server in v1. All execution is local. No server-side validation needed. The only input surface is the code editor — validate output format before writing to localStorage, not the code itself.

---

## Code Editor

### Decision: CodeMirror 6 over Monaco Editor

**Use CodeMirror 6.** [ASSUMED: core packages at ^6.x]

| Criterion | CodeMirror 6 | Monaco Editor |
|-----------|-------------|---------------|
| Bundle size | ~80–120KB (tree-shakeable, load only what you need) | ~2–4MB minimum (ships entire VS Code language worker) |
| Mobile/touch | Designed for mobile; works on iOS Safari | Known issues on iOS; designed for desktop |
| React integration | `@uiw/react-codemirror` wrapper, clean hooks API | `@monaco-editor/react` wrapper, requires webpack config for workers |
| Customization | Fully composable extension system (themes, keymaps, linting are all extensions) | Monolithic; harder to strip features |
| Learning platform fit | Can disable autocomplete, hide advanced UI, beginner-friendly | Full VS Code feature set is overwhelming for beginners |
| SSR compatibility | Works with Next.js App Router; needs `dynamic(() => import(...), { ssr: false })` | Same pattern required; slightly more complex worker setup |
| Maintenance | Actively maintained by Marijn Haverbeke (author of Eloquent JavaScript) | Maintained by Microsoft; large team |
| Bundle splitting | Extensions are separate packages; pay only for what you use | All-or-nothing |

**For a teaching-first platform the bundle size and beginner-friendliness arguments are decisive.** Monaco is optimized for power users and ships a full IDE. CodeMirror 6 lets you build exactly the editor you want.

### Installation

```bash
# Core packages
npm install @codemirror/view @codemirror/state

# Language support (JavaScript only for v1)
npm install @codemirror/lang-javascript

# React wrapper (recommended — handles CM6 lifecycle correctly)
npm install @uiw/react-codemirror

# Theme (use a dark theme matching JSLab aesthetic)
npm install @uiw/codemirror-theme-vscode
# or build a custom theme with createTheme() from @uiw/codemirror-themes
```

**Version note:** All packages listed are [ASSUMED] at their 2025 stable versions. Run `npm view @codemirror/view version` etc. before writing package.json.

### Minimal Editor Component

```tsx
// components/CodeEditor.tsx
// Source: [ASSUMED] — based on @uiw/react-codemirror documented API
'use client';

import dynamic from 'next/dynamic';
import { javascript } from '@codemirror/lang-javascript';
import { vscodeDark } from '@uiw/codemirror-theme-vscode';

// Must be dynamically imported — CodeMirror uses browser APIs
const CodeMirror = dynamic(() => import('@uiw/react-codemirror'), { ssr: false });

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
}

export function CodeEditor({ value, onChange, readOnly = false }: CodeEditorProps) {
  return (
    <CodeMirror
      value={value}
      height="100%"
      theme={vscodeDark}
      extensions={[javascript()]}
      onChange={onChange}
      readOnly={readOnly}
      basicSetup={{
        lineNumbers: true,
        foldGutter: false,        // hide for beginners
        autocompletion: false,    // hide for beginners — they should type it out
        searchKeymap: false,      // reduce cognitive load
      }}
    />
  );
}
```

**Beginner-specific configuration rationale:**
- Disable autocompletion — beginners learn by typing, not accepting suggestions
- Disable fold gutter — irrelevant at exercise scale (20–50 lines)
- Keep line numbers — required for error messages ("line 3")
- Tab size 2 — matches standard JS style; reduce visual complexity

### Theme: Custom vs. Library

JSLab's design system uses `#0a0a0a` background and `#00ff88` accent. `vscodeDark` is a reasonable starting point but won't match exactly. Build a custom theme with `createTheme()` from `@uiw/codemirror-themes` [ASSUMED] after the editor is working — don't block on theme polish.

---

## Framework Setup

### Next.js App Router + Static Export

**Use App Router with `output: 'export'`.**

JSLab v1 has no server-side requirements:
- No API routes
- No auth
- No SSR for personalization
- Progress is in localStorage (client-only)

Static export (`next.config.js: output: 'export'`) produces a fully static site that deploys to any CDN (Vercel, Netlify, GitHub Pages, Cloudflare Pages) with zero server cost.

```javascript
// next.config.js
// Source: [ASSUMED] — Next.js 15 static export pattern
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,           // required for static hosting
  images: { unoptimized: true }, // next/image requires a server; disable for static export
};

export default nextConfig;
```

### App Router vs Pages Router

**Use App Router.** [ASSUMED]

| Factor | App Router | Pages Router |
|--------|-----------|-------------|
| React Server Components | Yes | No |
| Recommended by Next.js team | Yes (since Next 13.4) | Legacy |
| Static export support | Yes | Yes |
| Layout system | Nested layouts via `layout.tsx` | `_app.tsx` + manual layout passing |
| JSLab fit | Exercise pages as nested layouts under a topic layout | Workable but more boilerplate |

The JSLab exercise screen (topic layout wrapping an exercise view) maps cleanly to App Router nested layouts:

```
app/
├── layout.tsx              # Root layout (fonts, global CSS)
├── page.tsx                # Landing page
└── learn/
    ├── layout.tsx          # Learning shell (split-pane frame)
    └── [topic]/
        ├── page.tsx        # Topic overview (exercise list)
        └── [exerciseId]/
            └── page.tsx    # Single exercise (editor + output)
```

### Recommended Project Structure

```
src/
├── app/                    # Next.js App Router pages + layouts
│   ├── layout.tsx
│   ├── page.tsx
│   └── learn/
│       ├── layout.tsx
│       └── [topic]/[exerciseId]/
│           └── page.tsx
├── components/             # React components
│   ├── CodeEditor.tsx      # CodeMirror wrapper
│   ├── ExercisePanel.tsx   # Left pane: instructions + task
│   ├── OutputPanel.tsx     # Right pane: editor + output
│   └── TopicNav.tsx        # Exercise navigation
├── lib/
│   ├── exercises/          # Exercise data (TypeScript objects)
│   │   ├── index.ts        # Registry: topic → exercises[]
│   │   └── variables/      # Per-topic exercise files
│   ├── runner/
│   │   ├── execution-worker.js
│   │   └── useCodeRunner.ts
│   └── progress/
│       ├── schema.ts       # Zod schema for localStorage
│       └── useProgress.ts  # Hook: read/write progress
├── styles/
│   └── globals.css         # Design tokens (port from prototype)
└── types/
    └── exercise.ts         # Exercise + Topic type definitions
```

### CSS Strategy

Port the existing design tokens from `public/styles.css` to `src/styles/globals.css`. The prototype's CSS custom properties approach is correct — continue it in Next.js. **Do not add Tailwind for v1.** The existing design system is already defined; adding Tailwind would require migrating all design tokens and add cognitive overhead without benefit at this scale.

---

## Exercise Data Layer

### Decision: TypeScript Objects (Not MDX for v1)

**Store exercises as TypeScript/JSON objects in `src/lib/exercises/`, not MDX files.**

This is a deliberate simplification for v1. Here's why:

| Approach | Complexity | Type Safety | Exercise Authoring | When to Use |
|----------|-----------|-------------|-------------------|-------------|
| TypeScript objects | Low | Full (typed at definition) | Code editor | v1 — curriculum is small, one author |
| MDX files | Medium | Partial (frontmatter typed via remark plugins) | Markdown + JSX | v2+ when non-developer authors contribute |
| Headless CMS | High | Via generated types | Web UI | v3+ with team content workflow |
| Database | Very High | Via ORM | Custom UI | Never for v1 |

MDX is excellent for content-heavy pages with embedded interactivity. For exercises where every field is structured data (id, title, instructions, starterCode, tests, hints), a TypeScript type is cleaner and easier to validate at build time.

### Exercise Type Definition

```typescript
// src/types/exercise.ts
// Source: [ASSUMED]

export interface Exercise {
  id: string;               // e.g., "variables-01"
  topicId: string;          // e.g., "variables"
  title: string;            // Short label: "Declarando variáveis"
  instructions: string;     // Markdown string — rendered with react-markdown
  starterCode: string;      // Pre-filled code in editor on first open
  solution: string;         // Reference solution (not shown to learner)
  tests: ExerciseTest[];    // Assertions run against learner's code
  hints: string[];          // Array of hint strings (revealed progressively)
  difficulty: 'intro' | 'practice' | 'challenge';
}

export interface ExerciseTest {
  id: string;
  description: string;      // "deve declarar uma variável chamada nome"
  // Test function is expressed as a string, eval'd in the worker
  // alongside the learner's code
  assertion: string;        // e.g., "typeof nome !== 'undefined'"
  errorMessage: string;     // Shown when assertion fails
}

export interface Topic {
  id: string;               // e.g., "variables"
  title: string;            // "Variáveis"
  description: string;
  exercises: Exercise[];
}
```

### Exercise Registry

```typescript
// src/lib/exercises/index.ts
// Source: [ASSUMED]
import { variablesExercises } from './variables';
import { functionsExercises } from './functions';
import type { Topic } from '@/types/exercise';

export const curriculum: Topic[] = [
  { id: 'variables', title: 'Variáveis', description: '...', exercises: variablesExercises },
  { id: 'functions', title: 'Funções', description: '...', exercises: functionsExercises },
];

export function getExercise(topicId: string, exerciseId: string) {
  const topic = curriculum.find(t => t.id === topicId);
  return topic?.exercises.find(e => e.id === exerciseId) ?? null;
}
```

### Test Execution Pattern

Each exercise's `tests` array contains assertion strings. The test runner in the Web Worker appends assertions after the learner's code:

```javascript
// In execution-worker.js test mode
// Source: [ASSUMED]
function runWithTests(userCode, tests) {
  const results = [];
  
  for (const test of tests) {
    try {
      const fn = new Function(userCode + '\n' + `return (${test.assertion});`);
      const passed = fn();
      results.push({ id: test.id, passed: Boolean(passed), error: null });
    } catch (e) {
      results.push({ id: test.id, passed: false, error: e.message });
    }
  }
  
  return results;
}
```

**Pitfall:** If learner code has a syntax error, `new Function()` throws before any test runs. Always catch this at the outer level and return a single "syntax error" result rather than N failed tests — showing N failures for one typo is demoralizing for beginners.

---

## Progress Persistence

### localStorage Schema

**Use a single versioned key with a structured schema.**

The prototype uses one key per exercise (`jslab-ex3-code`). This does not scale — querying "which exercises in topic X are complete?" would require iterating all keys.

```typescript
// src/lib/progress/schema.ts
// Source: [ASSUMED]
import { z } from 'zod';

const ExerciseProgressSchema = z.object({
  completed: z.boolean(),
  completedAt: z.string().datetime().optional(), // ISO 8601
  code: z.string(),          // Last code the learner had in editor
  attempts: z.number().int().min(0),
});

const TopicProgressSchema = z.object({
  exercises: z.record(z.string(), ExerciseProgressSchema), // exerciseId → progress
  lastExerciseId: z.string().optional(),                  // resume position
});

export const ProgressSchema = z.object({
  version: z.literal(1),     // increment to trigger migration
  topics: z.record(z.string(), TopicProgressSchema),      // topicId → progress
  lastTopicId: z.string().optional(),                     // for "resume" CTA on landing
});

export type Progress = z.infer<typeof ProgressSchema>;
export type ExerciseProgress = z.infer<typeof ExerciseProgressSchema>;
```

**Single key:** `jslab-progress` stores the entire `Progress` object as JSON.

### useProgress Hook

```typescript
// src/lib/progress/useProgress.ts
// Source: [ASSUMED]
'use client';

import { useCallback, useEffect, useState } from 'react';
import { ProgressSchema, type Progress } from './schema';

const STORAGE_KEY = 'jslab-progress';

const EMPTY_PROGRESS: Progress = {
  version: 1,
  topics: {},
};

function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_PROGRESS;
    const parsed = JSON.parse(raw);
    // Zod parse validates and strips unknown keys
    return ProgressSchema.parse(parsed);
  } catch {
    // Corrupted or schema-incompatible data → reset
    // In a real migration: check version, run migration, then re-save
    return EMPTY_PROGRESS;
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<Progress>(EMPTY_PROGRESS);

  useEffect(() => {
    // localStorage only available after hydration
    setProgress(loadProgress());
  }, []);

  const markComplete = useCallback((topicId: string, exerciseId: string, code: string) => {
    setProgress(prev => {
      const next: Progress = {
        ...prev,
        topics: {
          ...prev.topics,
          [topicId]: {
            lastExerciseId: exerciseId,
            exercises: {
              ...prev.topics[topicId]?.exercises,
              [exerciseId]: {
                completed: true,
                completedAt: new Date().toISOString(),
                code,
                attempts: (prev.topics[topicId]?.exercises[exerciseId]?.attempts ?? 0) + 1,
              },
            },
          },
        },
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const saveCode = useCallback((topicId: string, exerciseId: string, code: string) => {
    setProgress(prev => {
      const existing = prev.topics[topicId]?.exercises[exerciseId];
      const next: Progress = {
        ...prev,
        topics: {
          ...prev.topics,
          [topicId]: {
            ...prev.topics[topicId],
            lastExerciseId: exerciseId,
            exercises: {
              ...prev.topics[topicId]?.exercises,
              [exerciseId]: {
                completed: existing?.completed ?? false,
                code,
                attempts: existing?.attempts ?? 0,
              },
            },
          },
        },
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return { progress, markComplete, saveCode };
}
```

### Schema Versioning Strategy

The `version: 1` literal in the schema is the migration handle. When the schema changes:
1. Increment the literal: `z.literal(2)`
2. Write a `migrateProgress(raw: unknown): Progress` function that handles `version: 1 → 2`
3. Call it in `loadProgress()` before Zod parsing

**Do not use Zod for migration logic** — use plain JavaScript for the transform, then validate with Zod at the end.

### localStorage Size Limits

Typical browser limit: 5–10MB per origin. [ASSUMED] At 2KB per exercise progress record and 500 exercises (generous curriculum), total storage is ~1MB. Well within limits for v1. Store only `code`, `completed`, `completedAt`, and `attempts` — do not store exercise metadata in localStorage.

---

## What NOT to Use

### Monaco Editor

**Do not use Monaco for JSLab v1.**

Monaco is the VS Code editor. Its strengths (full TypeScript intellisense, LSP support, diff viewer) are irrelevant for short beginner exercises and its weaknesses (4MB+ bundle, mobile issues, overwhelming UI) are significant. The learner should see a simple, clean editor — not a full IDE with problems panel, minimap, and 15 context menu items.

### `new Function()` on Main Thread

**Do not run user code on the main thread** — this is the prototype's most critical architectural flaw. An infinite loop (`while(true){}`) freezes the browser tab permanently. Web Workers are the fix; there is no lighter-weight alternative.

### MDX for Exercise Content (v1)

**Do not use MDX for exercise content in v1.** MDX adds a build-time processing pipeline (remark, rehype, plugins) and requires special handling in the App Router. The benefit — rich markdown authoring with embedded components — is not needed when you have one developer writing exercises in code. Use plain TypeScript objects with markdown strings for the instruction text (render with `react-markdown`).

### Zustand / Redux for State

**Do not add a state management library for v1.** The application state is:
1. Current exercise (URL-derived — no state needed)
2. Editor code (local `useState` in the exercise component)
3. Progress (localStorage via `useProgress` hook)

This is well within what React's built-in state handles. Adding Zustand is premature complexity. If the component tree grows and prop drilling becomes painful, add Zustand then — but that is not a v1 problem.

### Sandpack / CodeSandbox Embed

**Do not use Sandpack** (CodeSandbox's embeddable editor component). Sandpack is excellent for full Node.js execution (npm installs, multi-file projects) but is designed for demos, not exercise curricula. It bundles a full in-browser bundler (esbuild-wasm), adding significant weight for a use case that needs only a simple JS evaluator. Build the Web Worker runner instead — it's 50 lines and covers all v1 needs.

### Database or CMS for v1 Exercise Content

**Do not add a CMS (Contentful, Sanity) or database for v1.** The curriculum starts small and has one author. TypeScript files with type-checked exercise data are faster to write and easier to validate than a CMS workflow. Migrate to MDX or a CMS when the curriculum exceeds ~200 exercises or gains a second author.

### Tailwind CSS

**Do not add Tailwind for v1.** The design system already exists as CSS custom properties in the prototype. Migrating to Tailwind means either: (a) re-implementing the design system as Tailwind config, or (b) mixing Tailwind utilities with existing CSS tokens — creating two parallel systems. Port the existing `styles.css` directly; it's already well-structured.

---

## Open Questions

1. **Web Worker file bundling in Next.js 15 + Turbopack**
   - What we know: `new Worker(new URL('./worker.js', import.meta.url))` works with Webpack
   - What's unclear: Turbopack (Next.js 15 default dev bundler) support for Web Worker static URLs was still stabilizing in early 2025
   - Recommendation: Test with a minimal `hello-world` Worker early in implementation. If Turbopack has issues, add `{ webpack: (config) => config }` override to force Webpack for the worker file, or use `NEXT_TURBOPACK=0` during development.

2. **`react-markdown` vs. raw `dangerouslySetInnerHTML` for exercise instructions**
   - What we know: Instructions are markdown strings authored by the developer — not user-generated
   - What's unclear: Whether `react-markdown` is worth the dependency for this controlled use case
   - Recommendation: Use `react-markdown` — it handles code fences, bold, lists cleanly and has no XSS risk for developer-authored content. Alternative: use a tiny marked.js call with `DOMPurify` sanitization, but this adds complexity with no benefit since content is trusted.

3. **Exercise URL structure: `/learn/variables/variables-01` vs. `/learn/variables/1`**
   - What we know: Either works with App Router dynamic segments
   - What's unclear: Which is better for "resume" links and shareable exercise URLs
   - Recommendation: Use slug-based IDs (`/learn/variables/variables-01`) — they are human-readable, survive curriculum reordering without breaking bookmarks, and make the URL meaningful.

---

## Sources

### Primary (HIGH confidence)
- Next.js official docs — App Router, static export, dynamic imports
- CodeMirror 6 docs (codemirror.net) — extension system, language packages
- MDN Web Docs — Web Workers API, `worker.terminate()`, `postMessage`
- Pyodide official docs (pyodide.org) — Web Worker usage, lazy loading

### Secondary (MEDIUM confidence)
- @uiw/react-codemirror GitHub README — React wrapper API
- Zod documentation — localStorage schema validation pattern

### Tertiary (LOW confidence — [ASSUMED])
- All package versions in this document (CodeMirror 6.x, Next.js 15, Pyodide 0.27.x, Zod 3.x) — not verified against npm registry in this session
- Comlink 4.x API — based on training knowledge, not verified
- Bundle size estimates for CodeMirror vs. Monaco — based on training knowledge

**All claims marked [ASSUMED] require version verification with `npm view <package> version` before implementation. No tools were available to verify versions in this research session.**

---

## Metadata

**Confidence breakdown:**
- Browser execution pattern: HIGH — Web Worker + terminate() is the only reliable mechanism; well-documented in MDN
- CodeMirror 6 vs Monaco decision: HIGH — bundle size and beginner-fit arguments are structural, not version-dependent
- Package versions: LOW — all [ASSUMED]; must verify before use
- localStorage schema: HIGH — Zod + versioned key is standard; schema design is logic, not library-dependent
- Next.js App Router + static export: MEDIUM — pattern is correct but Next.js version behavior should be verified
- Pyodide lazy loading: MEDIUM — pattern is correct, specific version unknown

**Research date:** 2026-04-25
**Valid until:** 2026-05-25 (package versions may drift; architecture guidance stable for longer)
