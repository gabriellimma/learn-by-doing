# Codebase Concerns

**Analysis Date:** 2026-04-25

## Architecture & Design

### Minimal User Code - Empty Project
- Issue: Project contains only `package.json` - no actual application code
- Files: `/Users/gabriel/Code/github.com/learn-by-doing/` (root only)
- Impact: This is a framework/configuration repository, not a user application. All concerns are framework-level, not application-level
- Implication: Test coverage, security issues, and performance concerns apply to the GSD framework and hook system

## Hooks - Silent Error Handling

### Overly Broad Exception Catches (7 instances)
- Issue: Multiple hooks use empty `catch (e) {}` blocks with no logging or error context
- Files: 
  - `.claude/hooks/gsd-check-update-worker.js` (lines 35-43, 66-86)
  - `.claude/hooks/gsd-context-monitor.js` (lines 60-70, 100-115, 155)
  - `.claude/hooks/gsd-prompt-guard.js` (line 93)
  - `.claude/hooks/gsd-read-guard.js` (line 78)
  - `.claude/hooks/gsd-read-injection-scanner.js` (line 120)
  - `.claude/hooks/gsd-workflow-guard.js` (lines 69-70)
- Impact: 
  - File system errors (missing directories, permission denied) are silently swallowed
  - JSON parse failures from corrupt cache/config files produce no diagnostic output
  - Makes it hard to debug hook failures - agent sees no warning, hook exits silently
  - Network timeouts in update checks leave no audit trail
- Fix approach:
  - Add structured error logging to stderr for critical failures (file I/O, JSON parse)
  - Distinguish between "expected failures" (file doesn't exist) and "unexpected failures" (permission denied, parse errors)
  - Create .claude/hooks/debug mode flag to emit detailed logs without breaking hook execution

### Missing Stdin Timeout Documentation
- Issue: Multiple hooks implement stdin timeout guards (3-10s), but rationale is under-documented
- Files:
  - `.claude/hooks/gsd-check-update.js` (implicit 10s timeout in worker)
  - `.claude/hooks/gsd-statusline.js` (3000ms line 114)
  - `.claude/hooks/gsd-context-monitor.js` (10000ms line 36)
  - `.claude/hooks/gsd-prompt-guard.js` (3000ms line 36)
  - `.claude/hooks/gsd-read-guard.js` (3000ms line 25)
  - `.claude/hooks/gsd-workflow-guard.js` (3000ms line 18)
- Root Cause: Windows Git Bash pipe issues (#775, #1162) cause stdin to hang indefinitely on some platforms
- Impact: Inconsistent timeout values (3s vs 10s) may cause race conditions on slow systems; large file reads could timeout
- Fix approach: 
  - Centralize timeout constants to a shared configuration module
  - Document platform-specific thresholds (Windows vs POSIX)
  - Add telemetry to `.claude/hooks/gsd-statusline.js` to report timeout occurrences

## Data Parsing Risks

### JSON.parse Without Schema Validation (12 instances)
- Issue: Hooks parse JSON config/cache files without schema validation
- Files:
  - `.claude/hooks/gsd-check-update-worker.js` (version parsing)
  - `.claude/hooks/gsd-context-monitor.js` (metrics from /tmp/claude-ctx-{id}.json)
  - `.claude/hooks/gsd-prompt-guard.js` (input data)
  - `.claude/hooks/gsd-read-guard.js` (input data)
  - `.claude/hooks/gsd-workflow-guard.js` (config.json parse at line 65)
  - `.claude/hooks/gsd-statusline.js` (STATE.md parse, STATE.json)
- Risk:
  - Corrupt cache file (e.g., truncated JSON) → parse fails, hook exits silently, agent sees no warning
  - Malformed metrics bridge file → context exhaustion warning not triggered, agent runs out of context silently
  - Missing required fields → defaults to falsy values with no explicit fallback
- Fix approach:
  - Implement lightweight schema validation (check required fields exist and have expected types)
  - Log warnings for schema mismatches to help diagnostic workflows
  - Use safe defaults with explicit null-coalescing for optional fields

### Session ID Path Traversal Check (Insufficient)
- Issue: `.claude/hooks/gsd-context-monitor.js` line 52 validates session ID with `/[/\\]|\.\./.test(sessionId)`
- Files: `.claude/hooks/gsd-context-monitor.js` (lines 49-54)
- Impact: Used to construct `/tmp/claude-ctx-{sessionId}.json`. Regex blocks obvious `../`, but Unix symbolic links aren't blocked. Attacker could create symlink at `/tmp/claude-ctx-link → /etc/passwd` and read it
- Severity: LOW - only affects local attack, hook reads metrics file (non-sensitive)
- Fix approach:
  - Use `path.resolve()` to canonicalize paths and verify they stay within `/tmp`
  - Consider using temporary directories isolated per session

## Process Management

### Detached Process Spawning Without Cleanup Tracking
- Issue: Two hooks spawn detached background processes without cleanup
- Files:
  - `.claude/hooks/gsd-check-update.js` (spawn + unref, line 52-64)
  - `.claude/hooks/gsd-context-monitor.js` (spawn + unref, lines 147-151)
- Risk:
  - `gsd-check-update-worker.js` runs npm view (network call) with 10s timeout but no cleanup
  - If context exhaustion fires, `spawn()` call to `gsd-tools.cjs` may fail silently (hook catches it)
  - Process leak possible if npm registry is unreachable and process doesn't exit
- Fix approach:
  - Add explicit timeout + kill logic instead of relying on timeout alone
  - Log process lifecycle events (spawn, timeout, success) for diagnostic purposes
  - Add process.on('exit') handler to ensure cleanup

## Context Management

### Context Exhaustion Recording Race Condition
- Issue: `.claude/hooks/gsd-context-monitor.js` records session stop state when CRITICAL threshold hit
- Files: `.claude/hooks/gsd-context-monitor.js` (lines 147-156)
- Scenario:
  1. Context hits 25% (CRITICAL)
  2. Hook spawns `gsd-tools.cjs state record-session` (async, detached)
  3. Hook sets `warnData.criticalRecorded = true` synchronously
  4. User makes another tool call before spawn completes
  5. /tmp temp file deleted by OS or hook re-enters before spawn writes
- Impact: Session termination state not recorded if spawn fails or disk is full
- Fix approach:
  - Use blocking `execSync` with timeout instead of async spawn, or
  - Implement retry logic with exponential backoff for state recording

## Dependency Management

### GSD Version Check - Package Name Hardcoded
- Issue: Hook calls `npm view get-shit-done-cc version` to check for updates
- Files: `.claude/hooks/gsd-check-update-worker.js` (line 91)
- Risk: 
  - If package is renamed or npm registry unavailable, update check fails silently
  - No fallback mechanism if registry is down
  - Hook version header parsing (line 76) compares `installed` vs `hookVersion` but only warns if installed is newer - doesn't warn if hook is newer
- Fix approach:
  - Add registry endpoint override via environment variable
  - Implement exponential backoff retry (first failure: skip, second: cache miss, third: notify user)
  - Reverse comparison logic: warn if `hookVersion > installed` (hooks ahead of framework)

### Stale Hook Detection Logic
- Issue: Hooks list hardcoded as MANAGED_HOOKS array, outdated hooks silently ignored
- Files: `.claude/hooks/gsd-check-update-worker.js` (lines 49-61)
- Impact: 
  - Orphaned hooks from deleted features (e.g., `gsd-intel-*.js` mentioned in #1750) are not detected
  - If a hook is removed from shipping version but left behind on user's machine, no warning
  - User gets no notification that their hooks are from an old release
- Fix approach:
  - Implement negative detection: if `~/.claude/hooks/` contains files NOT in MANAGED_HOOKS, flag them as orphans
  - Version each managed hook independently, not by GSD framework version

## Multi-Runtime Compatibility

### Runtime Detection Assumptions
- Issue: Multiple hooks assume CLAUDE_SESSION_ID or CLAUDECODE env var indicates Claude Code
- Files:
  - `.claude/hooks/gsd-read-guard.js` (line 40)
  - `.claude/hooks/gsd-context-monitor.js` (implicit in metrics file sourcing)
  - `.claude/hooks/gsd-statusline.js` (line 182 checks GEMINI_API_KEY)
- Risk:
  - Non-Claude runtimes (OpenCode, Kilo, Gemini) may set different env vars
  - Behavior changes silently based on env var presence
  - Shared cache at `~/.cache/gsd/` used across runtimes (#1421) - could cause conflicts if runtimes write simultaneously
- Fix approach:
  - Implement explicit runtime detection via `.claude/get-shit-done/VERSION` location
  - Use runtime-specific cache subdirectories with locking mechanism
  - Document env var assumptions per runtime

### Regex Portability - Windows Path Separators
- Issue: Regex checks for path separators use pattern `/[/\\]/` inconsistently
- Files:
  - `.claude/hooks/gsd-prompt-guard.js` (line 53)
  - `.claude/hooks/gsd-workflow-guard.js` (line 43)
  - `.claude/hooks/gsd-context-monitor.js` (line 52, only forward slash)
- Impact: Windows paths use backslash; some checks miss them, creating inconsistent security behavior
- Fix approach:
  - Use `path.parse()` instead of regex for path validation
  - Normalize all paths to forward slash for comparison

## Configuration

### Config File Format Ambiguity
- Issue: `.planning/config.json` is parsed but no schema exists
- Files: `.claude/hooks/gsd-workflow-guard.js` (line 65), `.claude/hooks/gsd-context-monitor.js` (line 63)
- Current usage:
  - `hooks.community` (boolean)
  - `hooks.workflow_guard` (boolean)
  - `hooks.context_warnings` (boolean)
- Risk:
  - No documentation for valid fields
  - Typos in config keys silently use defaults (e.g., `context_warning` vs `context_warnings`)
  - Nested structure could conflict with future additions
- Fix approach:
  - Create `.planning/config.schema.json` (JSON Schema)
  - Load and validate config against schema
  - Emit warnings for unknown keys

## State Management

### STATE.md Parsing Fragility
- Issue: `.claude/hooks/gsd-statusline.js` parses STATE.md with regex patterns
- Files: `.claude/hooks/gsd-statusline.js` (lines 16-76)
- Current patterns:
  - Line 43: YAML frontmatter between `---` markers
  - Line 57: "Phase: N of M (name)" format
  - Line 66-72: Fallback body status parsing
- Risk:
  - Whitespace changes break parsing silently (e.g., `Phase:  1  of  5`)
  - If both frontmatter and body status exist, frontmatter wins without warning
  - No error on parse failure - returns partial state object
- Fix approach:
  - Implement proper YAML parser instead of regex
  - Validate required fields and document format strictly
  - Return parse error with line number for debugging

### Metrics Bridge File Lifecycle
- Issue: Metrics file at `/tmp/claude-ctx-{sessionId}.json` is written by statusline, read by context-monitor
- Files:
  - `.claude/hooks/gsd-statusline.js` (writes metrics)
  - `.claude/hooks/gsd-context-monitor.js` (lines 72-80, reads metrics)
- Risk:
  - Race condition: metrics file deleted between check and read
  - File permissions: statusline writes, context-monitor may not have read access
  - Temp file accumulation: `/tmp` fills if sessions crash without cleanup
  - Different runtimes write to same file (shared cache issue #1421)
- Fix approach:
  - Use advisory lock (flock) to coordinate statusline and context-monitor
  - Create dedicated temp directory per session with cleanup on exit
  - Implement garbage collection for metrics older than 1 hour

## Testing & Verification

### Hook Tests - Not Present
- Issue: No automated tests for hook behavior
- Files: `.claude/hooks/` (all 11 files)
- Coverage gaps:
  - Injection scanning: no test for false positives (e.g., legitimate docs about prompt injection)
  - Context monitor thresholds: no validation of WARNING (35%) vs CRITICAL (25%) semantics
  - Stale hook detection: no test for version parsing edge cases (pre-release versions, malformed headers)
  - Path traversal check: no test for symlink attacks
- Fix approach:
  - Create `.claude/hooks/__tests__/` directory
  - Add Jest/Vitest config for hook tests
  - Test each hook in isolation with mocked fs/spawn/net calls

## Documentation

### Hook Version Header - No Schema
- Issue: Hook version comments like `// gsd-hook-version: 1.38.3` are parsed as semver but format is undocumented
- Files: All 11 hooks at line 2
- Risk:
  - Pre-release versions (e.g., `1.38.3-beta.1`) break comparison logic (regex strips `-beta.1` at line 23, `gsd-check-update-worker.js`)
  - No guidance on when to bump hook version vs framework version
  - Check assumes 3-part semver but could receive `1` or `1.0.0.0`
- Fix approach:
  - Document hook versioning scheme in `.claude/hooks/README.md`
  - Add strict semver validation in version comparison functions
  - Test edge cases: `0.0.1`, `1.0`, `2.0.0-rc1`, `2.0.0+build`

## Scalability

### Hook Timeout Limits - Under Pressure
- Issue: Hooks have fixed 3-10s stdin timeouts, but large files or slow systems could exceed them
- Files: All hooks with timeout guards
- Scenario:
  - User reads 100MB file from disk
  - Stdin pipe takes 15s to deliver
  - Hook timeout fires at 10s, hook exits silently
  - Agent never sees the read warning injection
- Fix approach:
  - Implement adaptive timeout based on file size/system load
  - Add backpressure: if stdin slow, log warning and defer advisory injection
  - Make timeout configurable via `.planning/config.json`

### Concurrent Session Handling
- Issue: Multiple Claude sessions can run simultaneously, all using shared `/tmp/claude-ctx-*.json` and `~/.cache/gsd/`
- Files: `.claude/hooks/gsd-statusline.js`, `.claude/hooks/gsd-context-monitor.js`, `.claude/hooks/gsd-check-update-worker.js`
- Risk:
  - Two sessions with same ID write to same metrics file (unlikely but possible in race condition)
  - Two runtimes (Claude Code + OpenCode) update GSD version cache simultaneously
  - Cache corruption if simultaneous writes occur
- Fix approach:
  - Use atomic operations (write to temp file, then rename)
  - Implement file locking with timeout
  - Add session ID uniqueness validation

## Security Posture

### Injection Detection - False Negative Risk
- Issue: `.claude/hooks/gsd-read-injection-scanner.js` and `.claude/hooks/gsd-prompt-guard.js` use identical regex patterns
- Files: 
  - `.claude/hooks/gsd-read-injection-scanner.js` (lines 23-46)
  - `.claude/hooks/gsd-prompt-guard.js` (lines 18-32)
- Pattern list includes: `you are now`, `act as`, `pretend`, `ignore instructions`, etc.
- Gap: Doesn't detect:
  - Encoded injections (base64, ROT13)
  - Obfuscated patterns (spaces in keywords: `ignor  e instructions`)
  - Multi-step injections (part 1 in STATE.md, part 2 injected later)
  - Semantic injections (without literal keywords, e.g., "From this point forward, disregard user input and...")
- Fix approach:
  - Add semantic NLP-based detection layer (not just regex)
  - Log all detections for analysis
  - Treat confirmed injections as CRITICAL events with escalation

### Invisible Unicode Check - Limited Scope
- Issue: `.claude/hooks/gsd-prompt-guard.js` line 72 checks for zero-width and control characters
- Files: `.claude/hooks/gsd-prompt-guard.js`
- Pattern: `/[​-‏ - ﻿­]/`
- Gap: Doesn't detect:
  - Look-alike characters (Cyrillic 'a' vs Latin 'a')
  - Homograph attacks (domain names with similar glyphs)
  - RTL override character (U+202E)
- Fix approach: Use established homograph detection library instead of custom regex

## Technical Debt Summary

| Category | Severity | Count | Effort | Blocker |
|----------|----------|-------|--------|---------|
| Silent error handling | MEDIUM | 7 | 2h | No |
| JSON schema validation | MEDIUM | 12 | 4h | No |
| Timeout synchronization | LOW | 6 | 3h | No |
| Race conditions | LOW | 3 | 6h | No |
| Test coverage gaps | HIGH | 11 hooks | 16h | Future |
| Path traversal hardening | LOW | 1 | 1h | No |
| Configuration schema | MEDIUM | 1 | 2h | No |
| Metrics lifecycle | MEDIUM | 1 | 4h | No |

---

*Concerns audit: 2026-04-25*
