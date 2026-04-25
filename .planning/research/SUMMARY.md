# Research Summary — JSLab

## Stack Recommendation

**Next.js 15 (App Router, `output: 'export'`) + React + CodeMirror 6 (`@uiw/react-codemirror`) + Web Worker execution sandbox + TypeScript exercise data objects + Zod-validated localStorage schema.** CodeMirror 6 wins over Monaco on bundle size (~100KB vs ~4MB), mobile support, and beginner-friendly configurability. The Web Worker sandbox with a 5-second `worker.terminate()` kill-switch is non-negotiable — it is the only mechanism that stops an infinite loop. Exercise content lives in typed TypeScript objects (not MDX) for v1. Progress persists in a single `jslab-progress` localStorage key with a `schemaVersion` field and Zod parse on read.

> ⚠️ Package versions are ASSUMED — verify with `npm view <pkg> version` before writing `package.json`.

## Table Stakes for v1

- In-browser JS execution with visible `console.log` output
- Immediate, human-readable test feedback — pt-BR plain-language messages, never raw stack traces
- Exercise schema enforces: instruction + task + starter code + tests + hints on every exercise
- Topic-based navigation with free skip — no locked content
- Previous / next within a topic with per-exercise completion state
- Exercise reset button restoring starter code
- localStorage progress without account — resume across sessions
- Responsive layout — split-pane stacks on small screens

## Top Architecture Decisions

- **Web Worker is the execution boundary.** User code never runs on the main thread. Worker spawned per run, terminated after 5 seconds. Decided before any UI touches execution.
- **Test assertions serialize as strings across the Worker boundary.** `assertion` functions must be `.toString()`'d before `postMessage` and reconstructed with `new Function('ex', body)` inside the Worker — structured clone silently drops functions.
- **Exercise `exports` array drives the runner dynamically.** The executor never knows which exercise it's running; exercises declare `exports: ['soma', 'multiplica']` and the runner builds the return statement from that.
- **CodeMirror is uncontrolled.** Value read imperatively on Run click. Exercise switches via `key={exerciseId}` remount — never a synced prop.
- **All routes statically generated** via `generateStaticParams` + `output: 'export'` — zero server cost.

## Critical Pitfalls to Avoid

1. **Infinite loop freezes the tab (CRITICAL).** `while(true){}` with `new Function()` on main thread permanently freezes the tab. Web Worker + `setTimeout(worker.terminate, 5000)` is the only fix. Must be solved in Phase 1.

2. **Opaque test failures drive learner churn (CRITICAL).** Every test must carry a plain-language pt-BR error message. This is a schema requirement, not future polish — if exercises are authored without it, retrofitting is expensive.

3. **localStorage corruption on schema change.** Include `schemaVersion: 1` from day one. Wrap all reads in `try/catch`. Return empty store on mismatch.

## Build Order

1. **Exercise data model** — `types.ts` + 1 topic with 3–5 exercises + curriculum registry. Everything renders from this.
2. **Web Worker execution layer** — `runner.worker.ts` + serialize/deserialize tests + `useCodeRunner` hook. Verify in isolation before touching React.
3. **Progress layer** — Zod schema with `schemaVersion` + `useProgress` hook. Parallel to step 2.
4. **CodeMirror editor component** — `dynamic({ ssr: false })`, uncontrolled, imperative reset. Verify Tab key, undo, exercise-switch.
5. **Exercise screen + navigation** — Full UI assembly: exercise page, topic overview, landing, static generation.

## Research Flags

- Verify `new Worker(new URL('./runner.worker.ts', import.meta.url))` works in Next.js 15 with Turbopack before committing to that pattern
- Confirm `@uiw/react-codemirror` wrapper API vs raw `EditorView` before Phase 4

---
*Synthesized: 2026-04-25*
