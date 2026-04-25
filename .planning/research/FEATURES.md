# JSLab — Feature Research: Teaching-First Coding Education

**Researched:** 2026-04-25
**Domain:** Beginner coding education platforms — feature taxonomy
**Audience:** Complete beginners, Brazilian Portuguese, JavaScript first
**Anti-pattern:** HackerRank (competitive, intimidating)

---

## Source Notes

WebSearch was unavailable in this session. Platform feature claims below are drawn from training
knowledge (cutoff August 2025) of Codecademy, freeCodeCamp, Exercism, Khan Academy, The Odin
Project, and Scrimba. These platforms are stable and well-documented. All claims tagged `[ASSUMED]`
should be treated as well-grounded training knowledge, not live-verified.

---

## Platform Landscape Summary

| Platform | Primary Model | Audience | What It Does Well | What It Fails At |
|----------|--------------|----------|-------------------|------------------|
| Codecademy [ASSUMED] | Interactive lessons with inline editor | Beginners–intermediate | Guided, low friction, polished UI | Expensive pro tier; explanations shallow; competitive "paths" add noise |
| freeCodeCamp [ASSUMED] | Project-based curriculum | Beginners | Free, comprehensive, certifications | Long time-to-first-win; text-heavy; no inline execution for most content |
| Exercism [ASSUMED] | Practice exercises + human mentorship | Intermediate | Deep exercises, community mentoring, 70+ tracks | Not for complete beginners; assumes prior knowledge; no guided narrative |
| Khan Academy (CS) [ASSUMED] | Video + interactive canvas | Children/beginners | Extremely approachable; visual results instantly | Old JS engine, limited curriculum depth, not pt-BR |
| The Odin Project [ASSUMED] | Structured curriculum with external resources | Self-directed beginners | Honest about full stack, great community | Requires setup (Git, VSCode); high drop-off rate for true beginners |
| Scrimba [ASSUMED] | Interactive screencasts | Beginners–intermediate | "Pause and edit the instructor's code" model | Video-dependent; no pt-BR; requires audio engagement |
| HackerRank [ASSUMED] | Competitive challenges + hiring | Intermediate–advanced | Real interview prep, large problem bank | Score-focused; no teaching narrative; beginners feel inadequate immediately |

---

## Table Stakes
> Must have or beginners get lost, frustrated, or drop off. These are the minimum viable teaching loop.

### TS-01 — In-browser code execution with visible output
**What it is:** Learner writes code in the browser and sees output without any setup.
**Why it's table stakes:** Setup friction (Node, terminal, IDE) is the #1 drop-off point for complete beginners. The "write → run → see" loop must be instant.
**How platforms do it:** Codecademy's inline REPL; freeCodeCamp's editor pane; Khan Academy's canvas.
**JSLab:** Already decided — Web Worker sandbox with timeout. [VERIFIED: PROJECT.md]
**Complexity:** Medium — Web Worker + stdout capture + timeout guard is ~1–2 days of focused work.

### TS-02 — Immediate, human-readable test feedback
**What it is:** After running code, the learner sees "Test passed" or a plain-language description of what went wrong — not a raw stack trace.
**Why it's table stakes:** Raw errors ("TypeError: Cannot read property 'x' of undefined") are demotivating and uninterpretable for beginners. Feedback must say what the code should have done.
**How platforms do it:** Codecademy shows colored pass/fail per test with a message. freeCodeCamp shows a checklist of assertions.
**JSLab implication:** Each exercise needs authored failure messages, not raw assertion output.
**Complexity:** Medium — requires a thin test result display layer and discipline in exercise authoring.

### TS-03 — Clear exercise structure: instruction + task + starter code
**What it is:** Every exercise has three explicit parts — what concept is being taught (instruction), what the learner must do (task), and code already in the editor (starter code).
**Why it's table stakes:** Without starter code, beginners face a blank editor and freeze. Without a clear task, they don't know what success looks like.
**How platforms do it:** Codecademy's left pane is instruction + task; editor pre-populated. Exercism provides a stub file.
**JSLab:** Split-pane design already carries this. Exercise data layer must enforce it structurally.
**Complexity:** Low (design already decided) — complexity is in content authoring discipline, not code.

### TS-04 — Topic-based navigation with completion state
**What it is:** Exercises grouped into named topics (e.g., "Variáveis", "Funções", "Arrays"). Learner sees which topics exist, which exercises they've done, and where they are.
**Why it's table stakes:** Without structure, the learner doesn't know what they've learned or what comes next. Topic grouping also sets expectations about scope.
**How platforms do it:** Codecademy's sidebar; freeCodeCamp's curriculum map; Khan Academy's mission dashboard.
**JSLab:** localStorage progress tracking + topic overview screen. [VERIFIED: PROJECT.md]
**Complexity:** Medium — localStorage schema, topic overview UI, exercise index per topic.

### TS-05 — Topic skip / free navigation
**What it is:** Learner can jump to any topic at any time, not forced to complete Topic 1 before accessing Topic 2.
**Why it's table stakes:** Beginners who already know some concepts drop off if forced to prove basics. Trust is a prerequisite for engagement.
**How platforms do it:** freeCodeCamp allows jumping; Codecademy gates some content behind path completion (a source of frustration).
**JSLab:** Already a decided requirement. [VERIFIED: PROJECT.md]
**Complexity:** Low — navigation is unconstrained; completion state is purely cosmetic.

### TS-06 — Previous / next navigation within a topic
**What it is:** Within a topic, arrow-based or button-based navigation between exercises. Learner can revisit completed exercises.
**Why it's table stakes:** Linear navigation is the minimal wayfinding primitive. Without it, the learner is lost.
**JSLab:** Already a stated requirement. [VERIFIED: PROJECT.md]
**Complexity:** Low.

### TS-07 — Hint system (authored, not AI)
**What it is:** At least one hint per exercise that gives a nudge without giving away the answer.
**Why it's table stakes:** When stuck, beginners either give up or copy-paste answers. A well-authored hint keeps them in the productive struggle zone.
**How platforms do it:** Codecademy has a "Get a hint" button. Exercism shows hints in a collapsible panel.
**JSLab implication:** PROJECT.md explicitly rules out AI hints. Hints must be authored per-exercise.
**Complexity:** Low (UI) + High (content) — the UI is a tooltip/accordion; the work is authoring quality hints for every exercise.

### TS-08 — Exercise reset / "start over"
**What it is:** A button that restores the editor to the original starter code.
**Why it's table stakes:** Beginners frequently mangle starter code and need an escape hatch. Without reset, they feel trapped.
**How platforms do it:** Codecademy has "Reset" prominently in the editor toolbar.
**Complexity:** Trivial — reset editor content to the exercise's `starterCode` value.

### TS-09 — Persistent progress without account creation
**What it is:** The learner's completed exercises are remembered across browser sessions without signing up.
**Why it's table stakes for JSLab:** "No sign-up, no friction" is the core value prop. A learner who comes back the next day and sees their progress preserved has a reason to continue.
**How platforms do it:** Most require accounts. JSLab differentiates here.
**JSLab:** localStorage. [VERIFIED: PROJECT.md]
**Complexity:** Low — localStorage read/write on exercise completion and page load.

### TS-10 — Mobile-readable layout (responsive, not mobile-optimized)
**What it is:** The platform doesn't break or become unusable on a phone. A split-pane IDE is not ideal on mobile, but it should degrade gracefully.
**Why it's table stakes:** A significant portion of Brazilian internet users access content on mobile. The platform should at minimum be usable on a tablet.
**Complexity:** Low–Medium — CSS responsive breakpoints; the split-pane may stack vertically on small screens.

---

## Differentiators
> What makes JSLab meaningfully better than the alternatives for its target audience.

### D-01 — Many short exercises per topic (consolidation model)
**What it is:** Instead of 1–3 long exercises per concept, JSLab has many focused micro-exercises (5–15 per topic) each targeting one small skill.
**Why it differentiates:** Most platforms use a "guided project" model where you build something over many steps. That model teaches procedures, not concepts. Short repetitive exercises build genuine understanding through varied application.
**Contrast:** Codecademy: 1 exercise per concept, move on. freeCodeCamp: long projects. Exercism: 1 exercise per track topic (deep, not broad).
**JSLab:** Core product decision. [VERIFIED: PROJECT.md]
**Complexity:** Low (architecture) + High (content) — the system just needs to support N exercises per topic; the work is authoring them.

### D-02 — Brazilian Portuguese throughout
**What it is:** All UI copy, exercise instructions, task descriptions, hints, and error messages in pt-BR. Not translated from English — written in pt-BR from the start.
**Why it differentiates:** Every major coding platform is English-first. Brazilian beginners face a dual barrier: learning to code AND reading in a foreign language. JSLab removes one barrier entirely.
**Contrast:** All major competitors are English-first. Some offer Spanish; none offer pt-BR at teaching quality.
**Complexity:** Low (if authored in pt-BR from the start) — the cost is in content authoring discipline, not code.

### D-03 — Zero-friction start: no account, no setup, no installation
**What it is:** Open URL, start coding. Nothing else required.
**Why it differentiates:** Even "beginner friendly" platforms ask for email signup. For many beginners, that's a signal that something difficult is about to happen.
**Contrast:** Codecademy requires account. freeCodeCamp requires account for progress. The Odin Project requires Git + VSCode setup.
**JSLab:** Core value prop. [VERIFIED: PROJECT.md]
**Complexity:** Achieved by design (no auth, localStorage).

### D-04 — Explicit teaching narrative per exercise (not just task)
**What it is:** Each exercise begins with a plain-language explanation of the concept being practiced — not just "do X". The instruction section teaches before asking.
**Why it differentiates:** HackerRank and Exercism assume you already know the concept and need to practice. Codecademy's explanations are often one sentence. JSLab's instruction pane is where actual teaching happens.
**Complexity:** Low (UI already exists) + High (content quality).

### D-05 — Inline output panel with console.log visibility
**What it is:** The output pane shows `console.log` output from the learner's code, clearly formatted.
**Why it differentiates:** For beginners learning `console.log` as a debugging tool, seeing that output labeled and visible is a key "aha" moment. Some platforms obscure it behind a collapsible panel.
**Complexity:** Low — stdout capture from Web Worker, displayed in output pane.

### D-06 — Forgiving error display (plain language, not raw V8 errors)
**What it is:** When code throws an error, the platform shows a friendly translated message explaining what went wrong in terms the learner understands.
**Why it differentiates:** Raw V8/Node error messages are in English, technical, and discouraging. A beginners' platform should translate errors to Portuguese and plain language.
**Contrast:** Most platforms show raw stack traces or at best highlight the error line.
**Complexity:** Medium — error parsing + a translation/simplification layer. Can be progressive (v1: show error line + raw message; v2: add friendlier descriptions).

### D-07 — Visual completion progress within a topic
**What it is:** Inside a topic, a progress indicator (e.g., "3 / 10 exercícios concluídos") with per-exercise completion dots or checkmarks.
**Why it differentiates:** Progress visibility is the primary motivational feedback loop for beginners. Showing "I've done 3 of 10" is intrinsically rewarding without being competitive.
**Contrast:** HackerRank uses score. JSLab uses completion count — no ranking, no points, no streaks.
**Complexity:** Low — derived from localStorage completion state.

---

## Anti-Features
> Things JSLab should deliberately NOT build. These features optimize for the wrong metric or add friction that hurts beginners.

### AF-01 — Leaderboards and rankings
**Why not:** Rankings tell beginners they're slow. The top of a leaderboard is irrelevant to someone who just wants to understand `for` loops.
**The trap:** Easy to build as a "fun" feature. Damages the teaching environment.
**Reference:** HackerRank's #1 design failure — the score badge is the first thing you see.

### AF-02 — Streaks and gamified pressure
**Why not:** Daily streaks (Duolingo model) create anxiety when broken. For beginners with irregular schedules, a broken streak is a reason to quit. Progress should be cumulative and calm, not pressured.
**The trap:** Streaks improve retention metrics short-term. They increase drop-off when broken.

### AF-03 — XP points, badges, levels
**Why not:** Extrinsic motivation (points, badges) crowds out intrinsic motivation (understanding a concept). Learners start optimizing for points, not comprehension — leading to "pass by guessing" behavior.
**Exception:** Simple completion checkmarks are fine. A checkmark is acknowledgment, not reward.

### AF-04 — Time-limited challenges or timed exercises
**Why not:** Timed anything signals that speed matters. Beginners are already self-conscious about being slow. Timers are actively harmful to the learning state.

### AF-05 — AI-generated hints or explanations
**Why not:** Already ruled out in PROJECT.md. AI-generated content is inconsistent in quality and often wrong at the margins. For a beginner who doesn't know enough to evaluate the hint, bad AI hints teach bad habits.
**Reference:** PROJECT.md: "keep it human-authored for quality control". [VERIFIED]

### AF-06 — Social comparison features (other users' solutions, completion rates)
**Why not:** Seeing that "87% of users completed this in 2 minutes" makes a beginner who took 20 minutes feel inadequate. Social proof features optimize for confidence-destruction.

### AF-07 — Required linear progression / locked content
**Why not:** Gating Topic 3 behind Topic 2 completion treats learners as incapable of knowing what they need. Topic skip is already a stated requirement.
**Reference:** Codecademy's path locking is a documented frustration for experienced learners. [ASSUMED]

### AF-08 — Video content
**Why not:** Already ruled out in PROJECT.md. Video is passive. The platform is code-first.
**Reference:** PROJECT.md: "code-first, no videos". [VERIFIED]

### AF-09 — Mobile app
**Why not:** Already ruled out. Web-first, responsive. [VERIFIED: PROJECT.md]

### AF-10 — Backend / user accounts for v1
**Why not:** Already ruled out. Complexity with no v1 payoff. localStorage is sufficient.
**Revisit condition:** When the curriculum is large enough that "lost progress on a new device" becomes a real complaint from real users.

---

## Feature Priority Matrix (v1 Scope)

| Feature | Category | Complexity | v1? | Rationale |
|---------|----------|------------|-----|-----------|
| In-browser JS execution (Web Worker) | Table Stakes | Medium | YES | Core loop |
| Human-readable test feedback | Table Stakes | Medium | YES | Core loop |
| Exercise structure (instruction + task + starter) | Table Stakes | Low | YES | Core loop |
| Topic navigation + completion state | Table Stakes | Medium | YES | Orientation |
| Topic skip | Table Stakes | Low | YES | Trust / accessibility |
| Prev/next within topic | Table Stakes | Low | YES | Wayfinding |
| Hint system (authored) | Table Stakes | Low+content | YES | Retention |
| Exercise reset | Table Stakes | Trivial | YES | Safety valve |
| localStorage progress | Table Stakes | Low | YES | Core value prop |
| Responsive layout | Table Stakes | Low–Medium | YES | Reach |
| Many short exercises per topic | Differentiator | Low+content | YES | Core identity |
| Brazilian Portuguese throughout | Differentiator | Low+content | YES | Core identity |
| Zero-friction start | Differentiator | By design | YES | Core value prop |
| Teaching narrative per exercise | Differentiator | Low+content | YES | Differentiates from HackerRank |
| console.log output panel | Differentiator | Low | YES | Teaching tool |
| Visual progress within topic | Differentiator | Low | YES | Motivation |
| Forgiving error display | Differentiator | Medium | v1 basic, v2 rich | Phase it: show line in v1, friendly message in v2 |
| Python support | Out of scope | High | NO | v2 after JS solid |
| Leaderboards | Anti-feature | — | NEVER | Identity violation |
| Streaks / XP | Anti-feature | — | NEVER | Identity violation |

---

## Content Authoring Implications

The table above shows that most v1 complexity is in content, not code. The engineering surface is well-bounded. The ongoing work is authoring:

- Exercise instructions (in pt-BR, clear, pedagogically sequenced)
- Task descriptions (precise, unambiguous, one skill per exercise)
- Starter code (enough scaffolding to prevent blank-page paralysis)
- Test cases (fail with human-readable messages, not raw assertion errors)
- Hints (nudge without spoiling)

**This means the exercise data schema is the most important v1 engineering decision.** A schema that's too rigid will block good exercises. A schema that's too loose will produce inconsistent UX. The schema should enforce: `id`, `topic`, `title`, `instruction`, `task`, `starterCode`, `tests[]` (each with `description` + `assertion`), `hints[]` (ordered from subtle to direct).

---

## Assumptions Log

| # | Claim | Risk if Wrong |
|---|-------|---------------|
| A1 | Codecademy requires account creation to track progress | Low — JSLab differentiates regardless |
| A2 | Codecademy gates content behind path completion | Low — JSLab's open navigation is already decided |
| A3 | No major coding education platform offers pt-BR at native quality | Medium — if one exists, JSLab's language differentiator is weaker |
| A4 | freeCodeCamp requires account for progress persistence | Low — JSLab's no-account model is already decided |
| A5 | HackerRank is the dominant competitive platform Brazilian devs encounter | Low — the anti-pattern analysis holds regardless of which competitive platform is referenced |
