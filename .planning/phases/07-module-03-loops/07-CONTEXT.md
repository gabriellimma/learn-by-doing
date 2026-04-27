# Phase 7: Module 03: Loops - Context

**Gathered:** 2026-04-26
**Status:** Ready for planning

<domain>
## Phase Boundary

Add Module 03 (Loops) to the curriculum in `lib/curriculum.ts`. 10 lessons covering `for`, `while`, and `for...of` loops plus `break`/`continue`. No UI changes — content only.

</domain>

<decisions>
## Implementation Decisions

### Lesson coverage
- **D-01:** 10 lessons distributed as 4-3-2-1 across loop types: 4 × `for`, 3 × `while`, 2 × `for...of`, 1 × `break`/`continue`.
- **D-02:** Each group progresses from basic syntax to applied use — first lesson in each group introduces the loop, subsequent lessons build depth with more realistic tasks.

### Difficulty
- **D-03:** Module difficulty label: `"Intermediário"` — consistent with Module 02 (Condicionais), appropriate for learners who already know variables and conditionals.

### Exercise theme
- **D-04:** Mixed everyday scenarios — each lesson uses a different relatable context (counting items, printing a guest list, iterating over a shopping cart, etc.). No single cohesive story arc. Variety keeps the module engaging across 10 lessons.

### Language & content conventions
- **D-05:** All UI copy, lesson titles, descriptions, task descriptions, and hints in Brazilian Portuguese (pt-BR).
- **D-06:** `testCases` use JavaScript evaluation strings — same pattern as existing modules.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Curriculum data structure
- `lib/curriculum.ts` — Module and Lesson interfaces, existing module entries. New module appended to the `curriculum` array.

### Existing modules (reference for quality bar and style)
- Module 01 (Variáveis & Tipos) in `lib/curriculum.ts` — 10 lessons, Iniciante difficulty
- Module 02 (Condicionais) in `lib/curriculum.ts` — 10 lessons, Intermediário difficulty

No external specs — requirements fully captured in decisions above.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `lib/curriculum.ts` — `Module` and `Lesson` TypeScript interfaces already defined; new module is a plain object matching those types.
- `context/ProgressContext.tsx` — reads `curriculum` array; no changes needed for new module.
- `components/ide/SuccessModal.tsx` — reads `nextUrl` from lesson navigation; no changes needed.

### Established Patterns
- Module id: short string like `"m1"`, `"m2"` → use `"m3"`.
- Lesson id: short string like `"l1"`, `"l2"` — must be unique within the module (scoped by `moduleId:lessonId` composite key in progress storage).
- `exampleCode` field is optional — use it for lessons where seeing a pattern first helps comprehension.
- `hint` field: one concise sentence pointing toward the solution approach.

### Integration Points
- New module object appended to the `curriculum` array in `lib/curriculum.ts` — no routing, nav, or UI changes required.

</code_context>

<specifics>
## Specific Ideas

No specific requirements — open to standard approaches for lesson content and ordering within each loop group.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 07-module-03-loops*
*Context gathered: 2026-04-26*
