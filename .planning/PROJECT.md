# JSLab

## Current Milestone: v1.0 Next.js Rebuild

**Goal:** Rebuild the static HTML prototype into a Next.js + React application.

**Target features:**
- Rebuild the prototype in Next.js + React (replace static HTML with real component architecture)
## What This Is

JSLab is a teaching-first coding platform for complete beginners. Users learn JavaScript (and eventually Python) by completing many short, focused exercises organized by topic — no competitive ranking, no friction, just learn by doing. The experience runs entirely in the browser with no account required.

## Core Value

A complete beginner can open JSLab and make real progress in JavaScript today — no setup, no sign-up, no intimidation.

## Requirements

### Validated

- ✓ Landing page with hero, feature overview, and module grid — existing
- ✓ Learning screen with split-pane IDE, exercise content, browser-based code execution, and test runner — existing
- ✓ Design system: dark terminal aesthetic, JSLab brand, CSS tokens — existing

### Active

- [ ] Rebuild the prototype in Next.js + React (replace static HTML with real component architecture)
- [ ] Exercise data layer: structured exercise content (topic, instructions, starter code, tests, hints) decoupled from UI
- [ ] Topic-based curriculum: exercises grouped by topic, many exercises per topic to consolidate knowledge
- [ ] Topic skip / jump: learner can jump to any topic, not forced to start at zero
- [ ] Progress tracking in localStorage: which exercises completed, current position per topic
- [ ] Browser-based code execution with infinite-loop protection (Web Worker sandbox with timeout)
- [ ] Exercise navigation: previous / next within a topic, topic overview showing completion state
- [ ] Python exercises (v2, after JavaScript curriculum is solid)

### Out of Scope

- User accounts / auth — v1 is anonymous, progress in localStorage
- Backend API — v1 is pure frontend (Next.js static export or SSG)
- Competitive features (leaderboards, rankings, streaks) — the platform's identity is anti-competitive
- Video content — code-first, no videos
- Mobile app — web-first, responsive browser is sufficient for v1
- AI-generated hints or explanations — keep it human-authored for quality control

## Context

The static HTML/CSS/JS prototype (`public/`) establishes the visual design and UX patterns. The JSLab design system is documented in `.planning/codebase/`. Key prototype decisions to carry forward:
- Dark terminal aesthetic (#0a0a0a background, #00ff88 accent)
- JetBrains Mono for display/code, Inter for prose
- Split-pane: left = explanation + task, right = editor + output
- `contenteditable` editor in prototype — replace with CodeMirror 6 or Monaco in Next.js build
- Brazilian Portuguese UI copy throughout

The main gap in the prototype is that all exercise content is hardcoded inline. The v1 build needs a proper exercise data layer so the curriculum can grow without touching component code.

Inspiration for "what to avoid": HackerRank — too competitive, not built to teach. JSLab's success metric is learner progress, not scores.

## Constraints

- **Language**: Brazilian Portuguese — all UI copy is pt-BR
- **Tech stack**: Next.js + React — user's explicit choice
- **Execution environment**: Browser-only for v1 — no server-side code execution
- **Persistence**: localStorage only — no database, no API for v1
- **Content scope**: JavaScript first, Python later — don't over-engineer for multi-language from day one

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Next.js + React over plain HTML | Scalable component architecture; prototype approach won't scale as curriculum grows | — Pending |
| Browser-based code execution | No backend needed for v1; reduces complexity; localStorage-only progress | — Pending |
| No auth in v1 | Lower friction for beginners; "just open and start" is core to the value prop | — Pending |
| Many short exercises per topic | Knowledge consolidation through repetition, not marathon problems | — Pending |
| CodeMirror 6 for editor | `contenteditable` has known issues (paste, undo, browser quirks); CodeMirror is the standard | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-04-25 after initialization*
