# Architecture

**Analysis Date:** 2026-04-25

## Pattern Overview

**Overall:** Multi-agent orchestration framework for AI-driven project management and code execution

**Key Characteristics:**
- Agent-based delegation model with specialized role types (researchers, planners, executors, auditors)
- Workflow-driven orchestration with state persistence across phases
- Hook-based system for pre/post execution context monitoring and validation
- Document-driven planning (PLAN.md) and execution (SUMMARY.md) with atomic commits
- Context budget management to minimize token overhead during multi-agent execution

## Layers

**Orchestration Layer:**
- Purpose: Coordinate multi-agent workflows and manage phase execution
- Location: `.claude/get-shit-done/workflows/`
- Contains: Workflow definitions (plan-phase.md, execute-phase.md, map-codebase.md, etc.)
- Depends on: Command routing, agent availability, SDK query interface
- Used by: GSD commands (gsd:plan-phase, gsd:execute-phase, etc.)

**Agent Layer:**
- Purpose: Specialized AI agents that perform focused work (research, planning, execution, verification)
- Location: `.claude/agents/`
- Contains: 35+ agent definitions (gsd-codebase-mapper.md, gsd-planner.md, gsd-executor.md, etc.)
- Depends on: Project context, codebase documents, workflow instructions
- Used by: Orchestration layer via Task tool or sequential delegation

**Command Layer:**
- Purpose: User-facing command interface for GSD workflows
- Location: `.claude/commands/gsd/`
- Contains: 85+ command definitions (map-codebase.md, plan-phase.md, execute-phase.md, etc.)
- Depends on: Workflow orchestration, project STATE.md
- Used by: End users via `/gsd-command` syntax

**Hook System:**
- Purpose: Intercept and validate operations at pre/post execution boundaries
- Location: `.claude/hooks/`
- Contains: JavaScript/Bash hook scripts for guarding, monitoring, and validating
- Depends on: Settings.json configuration, hook registry
- Used by: Pre-tool, post-tool, and session lifecycle events

**Reference Layer:**
- Purpose: Shared documentation patterns, templates, and guidelines
- Location: `.claude/get-shit-done/references/`, `.claude/get-shit-done/templates/`
- Contains: Mandatory read files, few-shot examples, gate definitions, revision loops
- Depends on: None (reference material)
- Used by: All agents and orchestration workflows

**Configuration Layer:**
- Purpose: System-wide settings and initialization context
- Location: `.claude/settings.json`, `.claude/get-shit-done/` (contexts/)
- Contains: Hook routing, model selection, feature flags, SDK queries
- Depends on: None (configuration source)
- Used by: All layers for behavior customization

## Data Flow

**Standard Workflow (planning → execution):**

1. User invokes `/gsd-plan-phase` command
2. Orchestrator (plan-phase.md workflow) loads project STATE.md and phase context
3. Orchestrator spawns gsd-phase-researcher agent (if research needed)
4. Researcher analyzes phase scope and technical approach, produces RESEARCH.md
5. Orchestrator spawns gsd-planner agent
6. Planner reads codebase documents (.planning/codebase/), RESEARCH.md, STATE.md
7. Planner produces PLAN.md with task breakdown and dependencies
8. Orchestrator spawns gsd-plan-checker agent for verification
9. If checks fail: revision loop (max 3 iterations) with updated instructions
10. User runs `/gsd-execute-phase` command
11. Executor orchestrator loads PLAN.md, analyzes task dependencies
12. Groups tasks into parallel execution waves
13. Spawns gsd-executor agents for each wave
14. Each executor creates per-task commits, handles deviations, pauses at checkpoints
15. Executor produces SUMMARY.md with results
16. Orchestrator collects summaries, updates STATE.md, offers next steps

**Codebase Mapping Flow:**

1. User runs `/gsd-map-codebase` command
2. map-codebase orchestrator spawns 4 parallel gsd-codebase-mapper agents
   - Tech mapper: writes STACK.md, INTEGRATIONS.md
   - Arch mapper: writes ARCHITECTURE.md, STRUCTURE.md
   - Quality mapper: writes CONVENTIONS.md, TESTING.md
   - Concerns mapper: writes CONCERNS.md
3. Each mapper agent runs independently with fresh context
4. Agents write documents directly to `.planning/codebase/`
5. Orchestrator verifies all 7 documents exist, commits map
6. Offers next steps (plan-phase, execute-phase)

**State Management:**

- `.planning/STATE.md`: Project position, phase history, decisions, blockers (persisted across sessions)
- `.planning/ROADMAP.md`: Phase sequence, goals, dependencies
- `.planning/CONTEXT.md`: Current phase decisions, assumptions, deferred ideas
- `.planning/PLAN.md`: Detailed task breakdown with actions, checkpoints, dependencies
- `.planning/SUMMARY.md`: Execution results per task, deviations, metrics
- `.planning/codebase/`: Architecture reference documents (STACK.md, ARCHITECTURE.md, etc.)

## Key Abstractions

**Workflow:**
- Purpose: Orchestration blueprint defining phase progression (research → plan → verify → execute)
- Examples: `plan-phase.md`, `execute-phase.md`, `map-codebase.md`
- Pattern: Markdown with step definitions, agent spawning directives, error handling

**Agent:**
- Purpose: Specialized executor with focused responsibilities (research, plan, execute, verify)
- Examples: `gsd-planner.md`, `gsd-executor.md`, `gsd-codebase-mapper.md`
- Pattern: YAML frontmatter (name, description, tools) + role section + step-by-step process

**Command:**
- Purpose: User-facing interface to workflows with argument parsing
- Examples: `/gsd-plan-phase`, `/gsd-execute-phase`, `/gsd-map-codebase`
- Pattern: YAML metadata + objective section + execution_context reference

**Hook:**
- Purpose: Intercept tool usage and validate state transitions
- Examples: `gsd-prompt-guard.js`, `gsd-context-monitor.js`, `gsd-read-injection-scanner.js`
- Pattern: Node.js/Bash script registered in settings.json hook matrix

**Plan:**
- Purpose: Executable task specification with dependency graph and atomic boundaries
- Examples: `.planning/PLAN.md`, `.planning/codebase/ARCHITECTURE.md`
- Pattern: Markdown with task definitions, actions, dependencies, checkpoints, gates

## Entry Points

**User Commands:**
- Location: `.claude/commands/gsd/`
- Triggers: `/gsd-command-name` syntax in user prompts
- Responsibilities: Route to appropriate workflow, pass arguments, display feedback

**Workflows:**
- Location: `.claude/get-shit-done/workflows/`
- Triggers: Command invocation
- Responsibilities: Orchestrate agents, load state, spawn subagents, collect results, update STATE.md

**Agents:**
- Location: `.claude/agents/`
- Triggers: Workflow spawns via Task tool or direct prompt invocation
- Responsibilities: Execute focused work (research, plan, execute, verify), write output documents

**Hooks:**
- Location: `.claude/hooks/`
- Triggers: Tool usage events (Pre/Post, Session start/end)
- Responsibilities: Validate operations, monitor context, enforce guards

## Error Handling

**Strategy:** Layered validation with gates, checkpoints, and revision loops

**Patterns:**

- **Pre-execution validation:** Hooks validate state before Write/Edit operations (gsd-prompt-guard.js, gsd-workflow-guard.js)
- **Post-execution monitoring:** Context monitor tracks token usage and detects issues (gsd-context-monitor.js)
- **Read injection prevention:** Scanner detects forbidden file reads (gsd-read-injection-scanner.js)
- **Checkpoint gates:** Execution pauses at critical decision points requiring user approval
- **Revision loops:** Plan checkers verify quality; if issues found, planner revises (max 3 iterations)
- **Deviation handling:** Executors detect plan deviations, categorize (automatic vs. checkpoint), update SUMMARY.md
- **Phase boundary enforcement:** Pre-commit hooks validate phase transitions (gsd-phase-boundary.sh)

## Cross-Cutting Concerns

**Logging:** Orchestrator workflows log step progress and agent results; executors create per-task commit messages with detailed actions

**Validation:** Multi-layer checks:
- Hook system validates state at operation boundaries
- Verification gates enforce quality before execution
- Checkers audit plan completeness and coherence
- Auditors (Nyquist) validate verification coverage

**Authentication:** Project STATE.md and CONTEXT.md manage decision lock-in; user decisions are non-negotiable once locked

**Context Budget Management:** 
- Orchestrators read minimal initialization JSON from SDK queries
- Agents receive focused context only (codebase docs, current phase, relevant prior phases)
- Large files (AGENTS.md) explicitly excluded to prevent token overflow
- Direct document writes bypass orchestrator context transfer

---

*Architecture analysis: 2026-04-25*
