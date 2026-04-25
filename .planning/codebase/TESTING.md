# Testing Patterns

**Analysis Date:** 2026-04-25

## Test Framework

**Runner:**
- No test framework detected
- Project configuration: `package.json` specifies `"test": "echo \"Error: no test specified\" && exit 1"`
- No jest.config.*, vitest.config.*, or similar test configuration files found

**Assertion Library:**
- Not applicable — no test suite present

**Run Commands:**
```bash
npm test                          # Currently returns error: no test specified
```

## Test File Organization

**Location:**
- No `.test.js` or `.spec.js` files found in codebase
- Pattern: not established (no existing test files to analyze)

**Naming:**
- Not established (no tests present)

**Structure:**
- Not applicable (no test infrastructure in place)

## Testing Strategy

**Current State:**
- Zero test coverage across the codebase
- No testing framework integrated into development workflow
- Project ships with 1050 lines of Node.js hooks without automated tests

**Why Tests Are Missing:**
This is a GSD (Get-Shit-Done) framework project consisting of:
- Node.js hook scripts (gsd-*.js files)
- Agent markdown definitions (.md files in `.claude/agents/`)
- CLI commands and templates
- Infrastructure code rather than user-facing features

Most hooks are small, deterministic utilities with clear input/output contracts, though some (like `gsd-statusline.js` with 260 lines) handle complex state management that would benefit from test coverage.

## Known Testable Areas

**High Priority for Testing:**

**1. Version Comparison Logic** (`gsd-check-update-worker.js`)
- Function: `isNewer(a, b)` at lines 22-30
- Tests needed: semver comparison logic with pre-release handling
- Complexity: medium — requires test cases for edge cases like `'3-beta.1'` and pre-release stripping

**2. State Parsing** (`gsd-statusline.js`)
- Function: `parseStateMd(content)` at lines 39-76
- Tests needed: YAML frontmatter parsing, Phase line extraction, fallback logic
- Complexity: medium — multiple parsing paths (frontmatter vs body), null handling
- Current implementation: Regex-based parsing prone to edge cases with malformed STATE.md files

**3. Path Traversal Validation** (multiple files)
- Pattern: `/[/\\]|\.\./.test(sessionId)` used in `gsd-statusline.js`, `gsd-context-monitor.js`, `gsd-read-injection-scanner.js`
- Tests needed: validate that traversal sequences are correctly rejected
- Complexity: low — straightforward security test

**4. Injection Pattern Detection** (`gsd-prompt-guard.js`, `gsd-read-injection-scanner.js`)
- Arrays: `INJECTION_PATTERNS`, `SUMMARISATION_PATTERNS` with 20+ regex patterns
- Tests needed: ensure patterns match intended injection attempts without false positives
- Complexity: high — requires comprehensive test cases for each pattern

**5. Context Monitoring Logic** (`gsd-context-monitor.js`)
- Debounce mechanism: lines 95-122
- Threshold management: WARNING_THRESHOLD (35%), CRITICAL_THRESHOLD (25%)
- Tests needed: verify debounce counter resets, severity escalation bypasses debounce
- Complexity: medium — state machine-like behavior

## Testing Gaps

**Unit Testing Gaps:**

| Function | File | Risk Level | Why Test Needed |
|----------|------|------------|-----------------|
| `readGsdState(dir)` | `gsd-statusline.js:16-33` | Medium | Walks up directory tree; could infinite loop if parent detection fails |
| `formatGsdState(s)` | `gsd-statusline.js:83-106` | Low | String formatting; edge cases with missing state properties |
| `isNewer(a, b)` | `gsd-check-update-worker.js:22-30` | High | Semver logic is brittle; pre-release handling could fail silently |
| Regex matchers | `gsd-prompt-guard.js:18-33` | High | Security-critical; false negatives allow injection, false positives block legitimate content |
| `isExcludedPath(filePath)` | `gsd-read-injection-scanner.js:50-62` | Medium | Path matching with multiple patterns; platform-specific separators |
| Debounce logic | `gsd-context-monitor.js:95-122` | Medium | State persisted in temp files; reset/increment logic prone to off-by-one errors |

**Integration Testing Gaps:**

| Scenario | Files Involved | Gap | Impact |
|----------|----------------|-----|--------|
| Stdin timeout handling | All hooks | No tests | Hooks may hang if pipe closes unexpectedly; timeout guards untested |
| Config file reading | `gsd-context-monitor.js`, `gsd-workflow-guard.js` | No tests | Missing `.planning/config.json` could silently disable guards |
| Process spawning | `gsd-check-update.js`, `gsd-context-monitor.js` | No tests | Background worker spawning may fail silently on Windows/WSL |
| JSON bridge file I/O | `gsd-statusline.js` (writes), `gsd-context-monitor.js` (reads) | No tests | Race conditions possible if statusline runs concurrently with monitor |

## Mocking Patterns (Not Yet Implemented)

**Recommended Framework:**
- Use `jest` for Node.js testing — matches project's CommonJS structure
- Use `jest-mock-fs` or `memfs` for file system mocking (essential for hook testing)

**Mocking Strategy:**
```javascript
// Example (not currently in codebase):
const fs = require('fs');
jest.mock('fs');

describe('readGsdState', () => {
  it('returns parsed state when STATE.md exists', () => {
    fs.existsSync.mockReturnValue(true);
    fs.readFileSync.mockReturnValue('---\nstatus: planning\n---\nPhase: 1 of 5 (feature)');
    // ... test assertions
  });
});
```

**What to Mock:**
- `fs` module: file existence, read operations
- `process.cwd()` for directory context
- `path.join()` and `path.dirname()` for path operations
- `setTimeout` for timeout guard testing
- `JSON.parse()` for malformed input handling
- Environment variables: `process.env`

**What NOT to Mock:**
- Do not mock `process.stdin` — test actual stream behavior
- Do not mock regex matching — test actual pattern detection
- Do not mock core `spawn` behavior — test process actually detaches on Windows/Unix

## Test Coverage Goals

**Recommended Targets:**
- Statements: minimum 80% (critical paths: injection detection, path validation, state parsing)
- Branches: minimum 75% (error paths, null checks, timeout guards)
- Functions: 100% (all exported functions must have tests)
- Lines: minimum 80%

**Critical Coverage:**
- `INJECTION_PATTERNS` regex matchers: 100% — security-critical
- Path traversal validation: 100% — security-critical
- Semver comparison: 100% — version management relies on it
- Stdin/stdout handling: 80%+ — edge cases with pipe failures

## Example Test Structure (Not Implemented)

For future test implementation, recommended structure:

```javascript
// gsd-statusline.test.js
const { parseStateMd, formatGsdState } = require('./gsd-statusline.js');

describe('parseStateMd', () => {
  it('parses YAML frontmatter correctly', () => {
    const content = '---\nstatus: executing\nmilestone: v1.0\n---\nPhase: 2 of 5 (fix)';
    const result = parseStateMd(content);
    expect(result.status).toBe('executing');
    expect(result.milestone).toBe('v1.0');
  });

  it('extracts phase number and name', () => {
    const content = '---\nstatus: planning\n---\nPhase: 2 of 5 (bugfix)';
    const result = parseStateMd(content);
    expect(result.phaseNum).toBe('2');
    expect(result.phaseName).toBe('bugfix');
  });

  it('handles missing frontmatter gracefully', () => {
    const content = 'Status: executing\nPhase: 1 of 3';
    const result = parseStateMd(content);
    expect(result.status).toBe('executing');
  });

  it('returns null for missing state properties', () => {
    const content = '---\n---';
    const result = parseStateMd(content);
    expect(result.status).toBeUndefined();
  });
});

describe('formatGsdState', () => {
  it('formats complete state with all properties', () => {
    const state = { milestone: 'v1.0', milestoneName: 'Features', status: 'executing', phaseNum: '2', phaseTotal: '5', phaseName: 'bugfix' };
    const result = formatGsdState(state);
    expect(result).toContain('v1.0');
    expect(result).toContain('executing');
    expect(result).toContain('bugfix');
  });

  it('gracefully handles missing properties', () => {
    const state = { status: 'executing' };
    const result = formatGsdState(state);
    expect(result).toBe('executing');
  });
});
```

## Current Testing Reality

**As of 2026-04-25:**
- Zero automated tests
- No CI/CD pipeline (no GitHub Actions, Travis, etc. configured)
- Code quality relies on manual review and hook-time validation
- Risk: changes to critical paths (version comparison, injection detection, path validation) could introduce regressions undetected

**Blockers to Adding Tests:**
1. No test framework installed (would need `npm install --save-dev jest`)
2. Hooks execute as scripts (not modules) — require refactoring to export testable functions
3. No development setup (no `.prettierrc`, `.eslintrc`, or testing conventions documented)

---

*Testing analysis: 2026-04-25*
