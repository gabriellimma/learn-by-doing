# Phase 4: Curriculum Data Layer & Navigation - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-04-25
**Phase:** 04-curriculum-data-layer-navigation
**Areas discussed:** Module 1 lesson scope, Post-lesson completion flow, Content depth per lesson

---

## Module 1 Lesson Scope

| Option | Description | Selected |
|--------|-------------|----------|
| 5–6 lessons | Core JS concepts without overwhelming | |
| 8–10 lessons | Deeper coverage with arrays, string methods | ✓ |
| 3–4 lessons | Quick win fundamentals | |

**Topics selected:** Loops, Variáveis & tipos (from options)

**Key clarification:** User noted "we will have more than one lesson per topic — when learning conditionals, we have to do at least 10 exercises." This fundamentally changes the structure: each topic = ~10 exercises, not 1.

| Module structure option | Selected |
|------------------------|----------|
| Module 1 = one topic only | ✓ |
| Module 1 = all beginner topics | |
| One module per topic | |

| Phase scope | Selected |
|-------------|----------|
| Complete 1 full topic (~10 exercises) | ✓ |
| 2–3 per topic, stub rest | |
| All exercises (40–50+) | |

| Topic for Module 1 | Selected |
|--------------------|----------|
| Condicionais | |
| Funções básicas | |
| Variáveis & Tipos (absolute zero) | ✓ |

---

## Post-lesson Completion Flow

| Option | Description | Selected |
|--------|-------------|----------|
| Stay on lesson + manual Next click | Badge appears, user controls pacing | |
| Auto-advance to next lesson after 2 seconds | Momentum-driven | ✓ |
| Celebration overlay then button | Requires new modal component | |

**End of module behavior:**

| Option | Selected |
|--------|----------|
| Navigate to /learning labeled 'Ver Resumo' | ✓ |
| Disable Next button with 'Fim do Módulo' | |
| Navigate to next module | |

---

## Content Depth per Lesson

| Test cases | Selected |
|------------|----------|
| 2–3 per lesson | |
| 4–5 per lesson | |
| Varies by complexity | ✓ |

| Example code | Selected |
|--------------|----------|
| Yes, always — every lesson has one | ✓ |
| Only for new concept introductions | |

---

## Claude's Discretion

- Exact exercise titles and content for Variáveis & Tipos topic
- Auto-advance transition/animation style
- Whether to migrate existing l1/l2 lessons

## Deferred Ideas

- Condicionais topic (10+ exercises)
- Funções topic (10+ exercises)
- String methods, Loops — future modules
- Celebration overlay on completion
