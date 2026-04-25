# JSLab — Platform Pitfalls Research

**Researched:** 2026-04-25
**Domain:** Browser-based coding education platform (Next.js + React + CodeMirror 6 + localStorage)
**Confidence:** MEDIUM overall — web/tool access unavailable this session; claims tagged per provenance protocol
**Scope:** Greenfield pitfalls dimension. Consumed by planner as risk register and verification checklist source.

---

## Summary

Coding education platforms for beginners fail in two independent layers: the **technical runtime** (code
execution, editor integration, persistence) and the **pedagogical design** (exercise quality, curriculum
sequencing, test feedback). Most teams fix the second layer too late — after learners have already
churned. JSLab's stack choices (Web Worker sandbox, CodeMirror 6, localStorage, Next.js static export)
are sound, but each choice carries a specific set of integration traps that are non-obvious until hit.

The single most dangerous pitfall for JSLab is **no infinite-loop protection at launch**. The prototype
already has this acknowledged (CONCERNS.md: "Critical: No Sandbox Timeout"). It is a browser-freeze bug
that a first-time beginner will hit within minutes of starting, because infinite loops are one of the
first mistakes beginners make. Everything else is recoverable; this one drives permanent churn.

The second-most dangerous category is **bad test error messages**. Beginners cannot debug terse assertion
failures. "Expected 5 but got undefined" is a wall. "Expected 5 but got undefined — make sure your
function returns the result, not just prints it" is a door. Every test in the exercise data layer must
carry a beginner-readable `hint` field alongside the assertion.

**Primary recommendation:** Address the Web Worker sandbox (with kill timeout) in the first implementation
phase and treat test message quality as a first-class requirement in the exercise data schema — not
something to fix later.

---

## Pitfall Inventory

Pitfalls are grouped by domain. Each entry includes: what goes wrong, why it happens, warning signs, prevention strategy, and which JSLab phase should own the fix.

---

### Domain 1: Browser Code Execution

---

#### P-EXEC-01: Infinite Loop Freezes the Browser Tab

**Confidence:** HIGH [ASSUMED — universally documented behavior]

**What goes wrong:**
User writes `while(true){}` or a recursive function with no base case. The main thread blocks. The entire
tab — including the UI that would let them click "Stop" — becomes unresponsive. On some browsers the
whole window freezes. The user has no recourse except to force-kill the tab and lose any unsaved work.

**Why it happens:**
JavaScript is single-threaded. Running user code on the main thread means user code can starve the event
loop. `new Function()` (the prototype's current approach) runs synchronously on the main thread with no
escape mechanism.

**Warning signs:**
- Code is executed via `new Function()` or `eval()` without a Worker
- There is no `setTimeout`-based kill mechanism
- "Run" button has no loading / stop state

**Prevention:**
1. Execute all user code inside a `Worker` (Web Worker), never on the main thread.
2. Set a wall-clock timeout on the main thread: if the Worker has not posted a result within N ms
   (recommended: 3000 ms for synchronous exercises, configurable per exercise), call `worker.terminate()`.
3. Restart a fresh Worker for each run — Workers cannot be "un-frozen," only terminated.
4. Show a clear timeout message: "Seu código não terminou em 3 segundos. Verifique se há um loop
   infinito." [ASSUMED — pt-BR copy, adjust to match brand voice]

**Phase:** Phase implementing browser-based code execution (first implementation phase per PROJECT.md).

---

#### P-EXEC-02: Worker Termination Leaks — Multiple Runs Queue Up

**Confidence:** HIGH [ASSUMED]

**What goes wrong:**
User clicks "Run" rapidly (or a previous run is still executing). Each click spawns a new Worker. The UI
receives responses out of order: the second run's output arrives before the first run's output. The learner
sees results from the wrong run. In the worst case, 10 Workers are alive simultaneously, each consuming
memory and CPU.

**Why it happens:**
Without explicit lifecycle management, Worker creation is fire-and-forget. The "Run" button does not guard
against concurrent execution.

**Warning signs:**
- No `currentWorker` reference stored in component state
- "Run" button is not disabled during execution
- No `worker.terminate()` call before creating a new Worker

**Prevention:**
1. Store the active Worker in a ref: `const workerRef = useRef<Worker | null>(null)`.
2. On each "Run": if `workerRef.current` exists, call `workerRef.current.terminate()` first.
3. Disable (or show loading state on) the "Run" button while a Worker is active.
4. Clean up the Worker in the React component's `useEffect` cleanup: `return () => workerRef.current?.terminate()`.

**Phase:** Same phase as P-EXEC-01.

---

#### P-EXEC-03: XSS / Prototype Pollution from User Code Output

**Confidence:** MEDIUM [ASSUMED]

**What goes wrong:**
User code returns an object or string that is rendered into the DOM via `innerHTML`. A malicious or
accidental value like `<img src=x onerror=alert(1)>` executes JavaScript. Prototype pollution attacks
(`Object.prototype.isAdmin = true`) can corrupt the test runner's own comparison logic.

**Why it happens:**
The prototype already has `escHtml()` for error messages but test descriptions are rendered unsanitized
(CONCERNS.md notes this). The pattern of "developer-controlled strings are safe" breaks down when exercise
content comes from a data file that could be edited by multiple contributors.

**Warning signs:**
- Any `innerHTML =` assignment where the right-hand side includes user code output or exercise data
- Test description rendering using `innerHTML` directly
- `console.log` output rendered without sanitization

**Prevention:**
1. Render all user-visible output via `textContent` or React's default JSX rendering (which escapes by default).
2. Reserve `dangerouslySetInnerHTML` exclusively for static, developer-authored markdown that has been
   processed through a trusted sanitizer (e.g., DOMPurify). [ASSUMED — library name]
3. Run user code in a Worker with no access to the parent DOM — the Worker cannot call `document` APIs.
4. For the test runner: receive only serializable values (strings, numbers, booleans, plain objects) from
   the Worker via `postMessage`. Reject or sanitize anything else.

**Phase:** Code execution phase + exercise data layer phase.

---

#### P-EXEC-04: `postMessage` Serialization Failures Silently Drop Results

**Confidence:** HIGH [ASSUMED]

**What goes wrong:**
User code returns a value that cannot be structured-cloned: a function, a DOM node, a class instance with
methods, a circular reference. `postMessage` throws a `DataCloneError` inside the Worker. If the Worker's
`onerror` handler is not set up, the main thread never hears about it — the UI just hangs waiting for a
result that never comes.

**Why it happens:**
The structured clone algorithm (used by `postMessage`) does not support functions or DOM nodes. Beginners
frequently return functions by accident (e.g., `return soma` instead of `return soma(3, 4)`).

**Warning signs:**
- Worker `postMessage` passes the raw return value of user code without inspection
- No `worker.onerror` handler on the main thread
- No `try/catch` around `postMessage` in the Worker

**Prevention:**
1. Wrap `postMessage` in a `try/catch` inside the Worker. On `DataCloneError`, post an error message
   explaining the serialization failure.
2. On the main thread, always set `worker.onerror = (e) => handleError(e)`.
3. For test runner results, serialize explicitly: pass `{ passed: boolean, message: string }` objects —
   never raw user values.

**Phase:** Code execution phase.

---

#### P-EXEC-05: `console.log` Interception Is Harder Than It Looks

**Confidence:** HIGH [ASSUMED]

**What goes wrong:**
The platform wants to display the user's `console.log` output in an output panel. The naive approach —
overriding `console.log` inside the Worker — works for strings and numbers but breaks for objects (they
serialize as `"[object Object]"`), for multiple arguments (`console.log(a, b)` shows only `a`), and for
deeply nested values (circular references crash `JSON.stringify`).

**Why it happens:**
`JSON.stringify` is the most common serialization choice, but it does not handle all JavaScript values.
`util.inspect` (Node.js) is not available in browsers. Custom stringifiers are under-tested.

**Warning signs:**
- `console.log` override uses `JSON.stringify(args[0])` only
- Multiple `console.log` calls in one run overwrite each other instead of appending
- No handling for `undefined`, `NaN`, `Infinity`, functions, or circular references

**Prevention:**
1. Override `console.log` (and `.warn`, `.error`) inside the Worker to capture all calls.
2. Use a custom serializer that handles: `undefined` → `"undefined"`, `NaN` → `"NaN"`,
   `Infinity` → `"Infinity"`, functions → `"[Function: name]"`, circular refs → `"[Circular]"`.
   Libraries like `safe-stable-stringify` [ASSUMED — verify on npm] handle most edge cases.
3. Collect all `console.*` calls as an ordered array and send them all at once with the final result.

**Phase:** Code execution phase.

---

### Domain 2: Next.js + CodeMirror Integration

---

#### P-CM-01: CodeMirror Fails During SSR — "document is not defined"

**Confidence:** HIGH [ASSUMED — well-documented Next.js + browser-library pattern]

**What goes wrong:**
CodeMirror 6 directly references `window`, `document`, and `navigator` at module load time. When Next.js
pre-renders on the server (SSR or SSG), these globals do not exist. The build fails with
`ReferenceError: document is not defined` or produces a hydration mismatch error at runtime.

**Why it happens:**
Next.js attempts to render all components on the server by default. Browser-only libraries assume a DOM
environment.

**Warning signs:**
- CodeMirror imported at the top level of a page or layout component
- No `dynamic()` import wrapper with `{ ssr: false }`
- Build output includes SSR errors referencing CodeMirror internals

**Prevention:**
1. Wrap the entire editor component in `next/dynamic` with `ssr: false`:
   ```typescript
   // [ASSUMED — pattern; verify against current Next.js docs]
   const Editor = dynamic(() => import('@/components/Editor'), { ssr: false });
   ```
2. Do not import any CodeMirror module at the top level of server-rendered components.
3. If using the App Router, mark the editor component with `'use client'` AND use dynamic import — both
   are needed because `'use client'` alone does not disable SSR for that component.

**Phase:** Next.js migration / component architecture phase.

---

#### P-CM-02: CodeMirror Extensions Are Recreated on Every Render, Causing Flicker

**Confidence:** HIGH [ASSUMED]

**What goes wrong:**
CodeMirror 6 uses an immutable state + dispatch model. If the `extensions` array passed to `EditorView`
(or `useCodeMirror`) is recreated on every React render (e.g., defined inline in JSX), CodeMirror
reinitializes its state on every render — destroying undo history, resetting cursor position, and
causing a visible flicker.

**Why it happens:**
React recreates inline arrays and objects on every render. CodeMirror interprets a new extensions array
reference as a configuration change.

**Warning signs:**
- `extensions={[javascript(), oneDark, ...]}` defined directly in JSX
- Undo history resets when any parent state changes
- Console shows frequent CodeMirror `reconfigure` dispatches

**Prevention:**
1. Define the extensions array outside the component or with `useMemo`:
   ```typescript
   // [ASSUMED — pattern]
   const extensions = useMemo(() => [javascript(), theme, keymap.of(defaultKeymap)], []);
   ```
2. Use CodeMirror's `EditorView.reconfigure` compartments only for the extensions that need to change
   dynamically (e.g., the theme toggle).

**Phase:** Editor integration phase.

---

#### P-CM-03: Controlled Value Sync Creates Infinite Update Loops

**Confidence:** HIGH [ASSUMED]

**What goes wrong:**
The editor's current code value needs to be read by the test runner and written when the exercise changes.
A naive "controlled component" pattern — where React state drives CodeMirror's value and CodeMirror
updates drive React state — creates an infinite loop: CodeMirror edit → React state update → React
re-render → CodeMirror value reset → triggers another CodeMirror change event.

**Why it happens:**
CodeMirror 6 is not a React-controlled input. It manages its own internal state. Forcing it into a
controlled pattern fights the library's design.

**Warning signs:**
- `useEffect` that calls `editor.dispatch` whenever a `value` prop changes
- `onChange` that calls `setState` which triggers the effect above
- Laggy typing or cursor jumping to end of document

**Prevention:**
1. Treat CodeMirror as **uncontrolled** for user edits. React does not own the current typed value.
2. Use `editor.state.doc.toString()` to read the value imperatively (e.g., when "Run" is clicked) — not
   via synced React state.
3. For switching exercises (where the value must change from outside), use a one-way write:
   dispatch a transaction with the new content only when the `exerciseId` changes, not on every render.
4. Use `key={exerciseId}` on the editor component to fully remount when switching exercises — simpler
   and more reliable than imperative dispatch for this use case.

**Phase:** Editor integration phase.

---

### Domain 3: localStorage Pitfalls

---

#### P-LS-01: No Schema Version = Unrecoverable Corruption on Schema Changes

**Confidence:** HIGH [ASSUMED]

**What goes wrong:**
The progress data schema evolves (e.g., v1 stores `{ completedExercises: string[] }`, v2 stores
`{ topics: { [topicId]: { completed: number[], current: number } } }`). A returning user's browser still
has v1 data. The app reads it, gets `undefined` where it expects a number, and crashes or silently
corrupts the learner's progress state.

**Why it happens:**
localStorage has no schema enforcement. There is no migration layer by default. The first build just
reads whatever is there.

**Warning signs:**
- No `schemaVersion` field in the stored object
- `JSON.parse` result used directly without validation
- No `try/catch` around `localStorage.getItem` + parse

**Prevention:**
1. Include `schemaVersion: number` in every stored object from day one.
2. On read, check the version. If it does not match the current schema, run a migration function or
   discard and start fresh (with a user-visible notice: "Seu progresso foi redefinido após uma
   atualização.").
3. Write a `migrateProgress(raw: unknown): ProgressState` function that handles every known version.
4. Wrap all `localStorage` access in `try/catch` — `localStorage` throws `SecurityError` in private
   browsing on some browsers, and `QuotaExceededError` when full.

**Phase:** Progress tracking / exercise data layer phase.

---

#### P-LS-02: `localStorage` Is Synchronous and Blocks the Main Thread

**Confidence:** HIGH [ASSUMED]

**What goes wrong:**
Progress saves happen on every exercise completion. If the stored object is large (thousands of exercises,
hints viewed, timestamps), serialization and write block the main thread, causing jank exactly at the
moment the learner completes an exercise — the worst possible time for a performance hiccup.

**Why it happens:**
`localStorage.setItem` is synchronous. `JSON.stringify` of a large object is synchronous.

**Warning signs:**
- Progress write happens synchronously in the completion handler
- No throttling/debouncing of writes
- Stored object includes redundant data (full exercise text, not just IDs)

**Prevention:**
1. Store only IDs and minimal metadata — never duplicate exercise content in localStorage.
2. Debounce or batch writes: accumulate changes in memory and flush to localStorage with a short delay
   (e.g., 500 ms) or on the next `requestIdleCallback`.
3. For v1 scale (dozens of exercises), this is unlikely to be a real problem. Design the schema minimally
   now; optimize if it becomes measurable.

**Phase:** Progress tracking phase. Low urgency for v1 scale.

---

#### P-LS-03: Private Browsing / Storage Blocked Silently Breaks Progress

**Confidence:** HIGH [ASSUMED]

**What goes wrong:**
Safari in private browsing mode throws `SecurityError` synchronously when `localStorage.setItem` is
called. Firefox in strict mode can block localStorage. The app silently crashes or shows a blank screen
instead of gracefully degrading to a "progress won't be saved" mode.

**Why it happens:**
`localStorage` availability is not guaranteed. Feature detection is not standard practice for most
developers who assume a browser environment.

**Warning signs:**
- No `try/catch` around any `localStorage` call
- No `isLocalStorageAvailable()` guard function
- App silently fails when storage is blocked

**Prevention:**
1. Write a single `storage.ts` module that wraps all `localStorage` calls in `try/catch`.
2. On initialization, test availability: try writing and reading a sentinel value. If it fails, set a
   flag and operate in "no persistence" mode.
3. Show a non-blocking notice to the user: "Progresso não será salvo no modo privado."

**Phase:** Progress tracking phase.

---

#### P-LS-04: Storage Quota Exceeded Crashes on Write

**Confidence:** MEDIUM [ASSUMED]

**What goes wrong:**
`localStorage` has a 5 MB limit per origin in most browsers (varies). Writing a large progress object
(unlikely for v1 but possible if hints/timestamps/code snapshots are stored) throws `QuotaExceededError`.
Without a `try/catch`, the write silently fails and the calling code may assume success.

**Prevention:**
1. `try/catch` all `setItem` calls (same guard as P-LS-03).
2. On `QuotaExceededError`, attempt to prune oldest/least-important data, then retry once. If still
   failing, notify the user.
3. Keep the stored schema minimal (IDs only) to stay well within quota.

**Phase:** Progress tracking phase.

---

### Domain 4: Exercise Design

---

#### P-EX-01: Test Error Messages That Beginners Cannot Act On

**Confidence:** HIGH [ASSUMED — most documented pain point in coding education platforms]

**What goes wrong:**
A test fails and the learner sees: `AssertionError: Expected 10, got undefined`. The beginner does not
know if they named the function wrong, forgot to return, returned the wrong value, or misread the
instructions. They have no idea where to start. They close the tab.

**Why it happens:**
Test messages are written by developers who already know the answer. "Expected 10, got undefined" is
perfectly clear if you know what undefined means. It is opaque if you are learning what a function is.

**Warning signs:**
- Test schema has `description` and `assertion` but no `hint` or `errorMessage` field
- Test messages use technical vocabulary (`undefined`, `NaN`, `ReferenceError`) without explanation
- Test messages do not tell the learner what to do next, only what went wrong

**Prevention:**
1. Add a required `hint` field to the exercise test schema — a plain-language explanation of what the
   test checks and the most common reason it fails.
2. Distinguish error types: return value wrong vs. function not defined vs. runtime error. Each has a
   different hint.
3. Write test messages in pt-BR that a 12-year-old could act on. Bad: "got undefined". Good:
   "Sua função não retornou nenhum valor. Verifique se você usou `return` no final."
4. Review every test message during exercise authoring — treat it as copy, not code.

**Phase:** Exercise data layer phase (schema design). Ongoing during content authoring.

---

#### P-EX-02: Starter Code That Is Too Blank or Too Complete

**Confidence:** HIGH [ASSUMED]

**What goes wrong:**
- Too blank: `// Escreva sua função aqui` — beginner has no scaffold. They do not know the function
  signature, do not know what to return, are paralyzed before writing a single character.
- Too complete: the entire function is written except for one expression. It feels like a fill-in-the-blank
  worksheet, not coding. Learners complete exercises without understanding the structure.

**Why it happens:**
Exercise authors default to one extreme or the other. "Just add the one missing piece" is tempting because
it makes tests reliable. "Start from scratch" is tempting because it feels more authentic.

**Warning signs:**
- Starter code for early exercises has no function signature or variable declarations
- Later exercises have so much scaffold that the user change is < 5 tokens
- No progression in scaffold density across the curriculum

**Prevention:**
1. For early exercises (first 20%): always provide the function signature, opening/closing braces,
   and a comment indicating what to return. Leave only the body expression blank.
2. For middle exercises: provide the function signature only. Body is blank.
3. For late exercises: blank slate, build the whole thing.
4. Document the scaffold density convention in the content authoring guide so all contributors apply it
   consistently.

**Phase:** Exercise data layer phase + curriculum authoring.

---

#### P-EX-03: Instructions That Use Undefined Terms

**Confidence:** HIGH [ASSUMED]

**What goes wrong:**
Exercise instructions reference concepts the learner has not yet encountered in the curriculum. "Write a
function that uses a ternary operator to..." — if ternary hasn't been taught yet, the instruction is a
brick wall. The learner assumes they missed something, loses confidence, and churns.

**Why it happens:**
Exercise authors write from knowledge, not from the learner's perspective. The vocabulary of the
instruction is implicitly ahead of the curriculum position.

**Warning signs:**
- No prerequisite / vocabulary tracking in the exercise schema
- Instructions use terms before they appear in the topic order
- No glossary or inline term definitions

**Prevention:**
1. Add a `prereqs: string[]` field to the exercise schema listing the concepts required.
2. During curriculum authoring, enforce that every term used in instructions appears in a prior exercise
   or is defined inline in the current exercise's explanation.
3. Have a non-developer read the first 10 exercises. If they get stuck, find the undefined term.

**Phase:** Exercise data layer phase (schema) + curriculum authoring.

---

#### P-EX-04: Over-Testing Implementation Details Instead of Behavior

**Confidence:** HIGH [ASSUMED]

**What goes wrong:**
Tests assert `typeof result === 'function'` or check internal variable names. The learner writes a valid
solution that computes the correct answer via a different approach and the test fails. This teaches the
learner that the platform is wrong, not that their code is wrong. They lose trust in the test runner.

**Why it happens:**
Tests are written to be reliable, not to verify behavior. Checking the function name or type is easier
than checking the output.

**Warning signs:**
- Tests compare variable names or function structure, not return values
- Tests check `typeof`, `instanceof` or use `toString()` on the user function
- "Correct" solutions fail because they use an equivalent pattern (e.g., arrow function vs. function
  declaration)

**Prevention:**
1. Test outputs, not structure. Call the function with multiple representative inputs, check the return
   values.
2. Accept all valid JS patterns (arrow function, function declaration, function expression) if the
   output is correct.
3. Use at least 3 test cases per exercise: a typical input, an edge case, and a boundary value.

**Phase:** Exercise data layer phase + test runner design.

---

### Domain 5: Curriculum Design

---

#### P-CUR-01: Knowledge Gaps Between Topics — Learner Is Suddenly Lost

**Confidence:** HIGH [ASSUMED]

**What goes wrong:**
Topic A covers variables. Topic B suddenly requires conditionals and loops with no bridging topic. The
learner enters topic B without the prerequisites and experiences failure as "I'm bad at this" rather than
"I haven't learned this yet."

**Why it happens:**
Curriculum is designed by domain experts who do not model the learner's state of knowledge at each point.
Topics are designed in isolation.

**Warning signs:**
- No explicit dependency graph between topics
- Topic introductions assume knowledge from unstated prerequisites
- Learner drop-off rate spikes at a specific topic (observable in future analytics)

**Prevention:**
1. Build an explicit topic dependency graph — even a simple linear order is better than implicit
   dependencies.
2. Write each topic's first exercise as a "bridge" — it uses only concepts from prior topics plus one
   new concept.
3. Use the `prereqs` field in exercises (P-EX-03) at the topic level as well.

**Phase:** Curriculum design phase.

---

#### P-CUR-02: Too Few Exercises Per Topic — No Consolidation

**Confidence:** HIGH [ASSUMED — directly addresses JSLab's "many short exercises" value proposition]

**What goes wrong:**
A topic has 2-3 exercises. The learner encounters a concept, writes the answer once or twice, and moves
on. A week later they cannot remember how it works because there was no repetition. The platform's
claim to teach by doing is undermined.

**Why it happens:**
Content authoring is expensive. Authors write enough to "cover" the topic, not enough to consolidate it.

**Warning signs:**
- Topics with fewer than 5 exercises
- All exercises in a topic test the same pattern with only trivial variation (same function, different numbers)
- No exercises that combine the current topic's concept with a previously learned concept

**Prevention:**
1. Set a minimum of 6-8 exercises per topic as a content standard.
2. Last 2 exercises per topic should require combining the current concept with 1-2 prior concepts.
3. Vary the exercise type within a topic: write it from scratch, fix the bug, predict the output,
   extend the existing function.

**Phase:** Curriculum authoring. Ongoing.

---

#### P-CUR-03: Forcing Linear Order Alienates Intermediate Learners

**Confidence:** HIGH [ASSUMED — PROJECT.md already identifies "Topic skip / jump" as a requirement]

**What goes wrong:**
A learner who already knows variables and basic functions is forced to start at exercise 1 and complete
every beginner exercise before reaching anything new. They abandon the platform in the first session.

**Why it happens:**
Linear progress is the simplest implementation. "Topic skip" is deprioritized as "advanced."

**Warning signs:**
- No topic selection screen visible from the landing page
- Topic grid exists but all topics except the first are locked
- Progress tracking only supports a single active position

**Prevention:**
1. Make topic skip a first-class feature at v1 — not a future enhancement. The landing page topic grid
   already exists in the prototype; topics should be clickable immediately.
2. For a skipped topic, show a brief "Topics this uses: variables, functions" notice so the learner can
   self-assess readiness.
3. Completion state should be tracked per-topic independently — a learner can finish topic 5 without
   touching topic 3.

**Phase:** Progress tracking phase + navigation design.

---

### Domain 6: Test Runner Design

---

#### P-TR-01: Async Code Breaks Synchronous Test Assertions

**Confidence:** HIGH [ASSUMED]

**What goes wrong:**
An exercise (intended to be synchronous) has a learner accidentally write async code — `async function`,
`setTimeout`, a Promise return. The test runner calls the function, gets a Promise back instead of a
value, and all assertions fail with `Expected 5, got [object Promise]`. The learner has no idea what a
Promise is and cannot understand the error.

**Why it happens:**
Beginners copy patterns from Stack Overflow that use async/await. The test runner does not handle
Promise returns.

**Warning signs:**
- Test runner does not `await` the function call result
- No detection of Promise return values
- Error message is a raw serialization of a Promise object

**Prevention:**
1. In the test runner, always `await` the user function call: `const result = await userFn(...args)`.
2. If an exercise is explicitly synchronous, detect a Promise return and show:
   "Sua função retornou uma Promise. Esta tarefa não precisa de `async` ou `await`."
3. Add a `isAsync: boolean` flag to the exercise schema to control runner behavior.

**Phase:** Test runner phase + exercise data layer.

---

#### P-TR-02: Test Runner Has Access to Exercise Answers via Closure

**Confidence:** MEDIUM [ASSUMED]

**What goes wrong:**
The test runner code and the user code share the same execution scope (same Worker, same `eval` context).
A learner can call `runTests()` directly from their code, read the expected values from the test assertions,
or overwrite the test functions. This allows cheating but, more importantly, creates unexpected interactions
where learner code accidentally shadows test helper variables.

**Why it happens:**
Test runner and user code co-exist in the same global scope when executed together in one `eval` or
`new Function` call.

**Prevention:**
1. Execute user code and test assertions in separate scopes. User function is extracted (by name or by
   export) from user code execution, then passed into the test runner as a black-box argument.
2. Test runner never exposes expected values in scope when user code executes.
3. Pattern: Worker runs user code, extracts the return value of the function under test, sends it to
   a test assertion function that has no shared scope with user code.

**Phase:** Code execution + test runner design phase.

---

#### P-TR-03: Runtime Errors in User Code Are Swallowed or Misattributed

**Confidence:** HIGH [ASSUMED]

**What goes wrong:**
User code throws a `ReferenceError` (typo in variable name) or `TypeError` (calling undefined as a
function). The test runner catches this error as a test failure and shows it as "Test 1 failed" with no
indication that it was a runtime error, not a wrong answer. The learner spends 10 minutes debugging the
wrong thing.

**Why it happens:**
A single `try/catch` around all test assertions catches both test failures and runtime errors from user
code. They look the same at the catch site.

**Warning signs:**
- `try/catch` in test runner does not distinguish `AssertionError` from general `Error`
- Runtime errors display as test failures
- Error message does not include the original error type and message

**Prevention:**
1. Run user code in a separate `try/catch` from test assertions.
2. If user code throws, show a "Runtime Error" panel with the error type, message, and (if possible)
   line number — before running any tests.
3. Only run test assertions if user code executed without throwing.
4. Map common beginner errors to plain-language explanations:
   - `ReferenceError: X is not defined` → "A variável `X` não existe. Verifique se digitou o nome certo."
   - `TypeError: X is not a function` → "`X` não é uma função. Verifique se definiu a função com esse nome."

**Phase:** Test runner phase.

---

## Pitfall Quick Reference

| ID | Domain | Severity | Phase |
|----|--------|----------|-------|
| P-EXEC-01 | Code execution | CRITICAL | Execution phase |
| P-EXEC-02 | Code execution | HIGH | Execution phase |
| P-EXEC-03 | Code execution | MEDIUM | Execution + data layer phase |
| P-EXEC-04 | Code execution | HIGH | Execution phase |
| P-EXEC-05 | Code execution | MEDIUM | Execution phase |
| P-CM-01 | Next.js + CodeMirror | HIGH | Migration phase |
| P-CM-02 | Next.js + CodeMirror | MEDIUM | Editor integration phase |
| P-CM-03 | Next.js + CodeMirror | HIGH | Editor integration phase |
| P-LS-01 | localStorage | HIGH | Progress tracking phase |
| P-LS-02 | localStorage | LOW (v1 scale) | Progress tracking phase |
| P-LS-03 | localStorage | MEDIUM | Progress tracking phase |
| P-LS-04 | localStorage | LOW | Progress tracking phase |
| P-EX-01 | Exercise design | CRITICAL | Data layer + authoring |
| P-EX-02 | Exercise design | HIGH | Data layer + authoring |
| P-EX-03 | Exercise design | HIGH | Data layer + authoring |
| P-EX-04 | Exercise design | MEDIUM | Data layer + test runner |
| P-CUR-01 | Curriculum design | HIGH | Curriculum authoring |
| P-CUR-02 | Curriculum design | MEDIUM | Curriculum authoring |
| P-CUR-03 | Curriculum design | HIGH | Progress + navigation phase |
| P-TR-01 | Test runner | HIGH | Test runner phase |
| P-TR-02 | Test runner | MEDIUM | Execution + test runner phase |
| P-TR-03 | Test runner | HIGH | Test runner phase |

---

## Assumptions Log

All findings in this document are tagged `[ASSUMED]` — Bash and WebSearch were unavailable this session.
No claims were verified via npm registry, Context7, official docs, or live web search.

| # | Claim | Risk if Wrong |
|---|-------|---------------|
| A1 | Web Worker + terminate() is the standard infinite-loop mitigation | Could be missing a simpler browser-native approach; Worker approach is well-established |
| A2 | `next/dynamic` with `ssr: false` is required for CodeMirror 6 in Next.js | Could be resolved differently in App Router; pattern may have changed post-Next.js 15 |
| A3 | `key={exerciseId}` on editor component is the safest exercise-switch strategy | May cause unnecessary remount; CodeMirror compartments may be more efficient but are complex |
| A4 | localStorage 5 MB limit per origin | Actual limit varies by browser; Safari has historically been more restrictive |
| A5 | `safe-stable-stringify` handles Worker serialization edge cases | Package name assumed; verify on npm before using |
| A6 | `'use client'` alone does not disable SSR in Next.js App Router | This is the documented behavior, but verify against current Next.js docs |

**None of these assumptions represent blocking unknowns.** The mitigation strategies are directionally
correct even if implementation details differ. A1-A3 should be confirmed against official docs during
the implementation phase.

---

## Sources

All findings derived from training knowledge (cutoff August 2025). No live sources consulted this session.
Tag: `[ASSUMED]` throughout.

**High-confidence verification targets (check these during implementation):**
- CodeMirror 6 Next.js integration: https://codemirror.net/docs/ + Next.js docs on `dynamic()`
- Web Worker termination pattern: MDN Web Docs — Worker.terminate()
- localStorage error handling: MDN Web Docs — Web Storage API
- Next.js App Router + `'use client'` + SSR behavior: https://nextjs.org/docs/app/building-your-application/rendering/client-components

**Research date:** 2026-04-25
**Valid until:** 2026-07-25 (stable domain — pitfalls do not change rapidly)
