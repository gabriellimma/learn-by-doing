# Coding Conventions

**Analysis Date:** 2026-04-25

## Naming Patterns

**Files:**
- kebab-case for all file names: `gsd-prompt-guard.js`, `gsd-statusline.js`, `gsd-context-monitor.js`
- Prefix pattern: `gsd-` for all GSD-related hooks and agents
- Worker files: `gsd-*-worker.js` suffix for background processes
- Markdown files: UPPERCASE.md for documentation: `STATE.md`, `REVIEW.md`, `CHECKPOINT`

**Functions:**
- camelCase for all function names: `readGsdState()`, `parseStateMd()`, `formatGsdState()`, `isNewer()`, `isExcludedPath()`, `runStatusline()`
- Descriptive prefixes for utility functions: `read*`, `parse*`, `format*`, `is*`, `check*`
- Private/internal functions: no underscore prefix (JavaScript convention not used)

**Variables:**
- camelCase for local variables: `sessionId`, `filePath`, `stdinTimeout`, `currentDir`, `remaining`, `usableRemaining`
- UPPER_SNAKE_CASE for constants: `WARNING_THRESHOLD`, `CRITICAL_THRESHOLD`, `STALE_SECONDS`, `DEBOUNCE_CALLS`, `AUTO_COMPACT_BUFFER_PCT`, `MANAGED_HOOKS`
- Prefix conventions: `is*` for boolean checks: `fileExists`, `isGsdActive`, `isCritical`, `sessionSafe`
- Abbreviations used: `fs`, `os`, `path`, `cwd`, `ctx`, `env`, `pct`, `val`, `m` (regex match)

**Types:**
- Object properties: camelCase: `remaining_percentage`, `used_pct`, `timestamp`, `sessionId`, `lastLevel`, `callsSinceWarn`, `criticalRecorded`
- YAML/config keys: snake_case: `status`, `milestone`, `milestone_name`, `phaseNum`, `phaseTotal`, `phaseName`

## Code Style

**Formatting:**
- No formatter specified in project (no `.prettierrc`, `eslint.config.*`, or `biome.json`)
- Consistent 2-space indentation throughout codebase
- Shebang line: `#!/usr/bin/env node` for all executable hooks
- Version header required: `// gsd-hook-version: 1.38.3` as first comment line

**Linting:**
- No ESLint or Prettier configuration found
- Code follows implicit conventions (likely reviewed manually by maintainers)

**Spacing & Structure:**
- Blank lines between logical sections within functions
- Section markers used: `// --- [section name] -------------------------------------------------------`
- Inline comments use double slash: `//`
- Block comments minimal — focus on inline documentation

## Import Organization

**Order:**
1. Built-in Node modules: `const fs = require('fs');`
2. Standard library modules: `const path = require('path');`, `const os = require('os');`
3. Internal/relative imports: not used (no monorepo structure)
4. Derived/computed imports: `const { spawn } = require('child_process');`

**Path Aliases:**
- No alias system used — absolute paths and `path.join()` for file operations
- Relative imports avoided in favor of `__dirname` + `path.join()`: `path.join(__dirname, '..', 'get-shit-done', 'bin', 'gsd-tools.cjs')`

**Module Exports:**
- Direct function execution preferred over exports (hooks are executable scripts)
- No `module.exports` pattern (entry point code runs at module load)

## Error Handling

**Patterns:**
- Silent failures are common: `process.exit(0)` on errors to avoid blocking tool execution
- Try-catch blocks with comment explaining silent fail: `} catch (e) { // Silent fail — never block tool execution }`
- Graceful degradation: missing files/configs don't crash, just return null or skip features
- Non-critical failures noted in comments: `/* non-critical — don't let state recording break the hook */`

**Validation:**
- Input sanitization for path traversal: `/[/\\]|\.\./.test(sessionId)` pattern
- Explicit guards for empty/null values: `if (!sessionId) { process.exit(0); }`
- Timeout guards on stdin: `const stdinTimeout = setTimeout(() => process.exit(0), 3000);`

## Logging

**Framework:** console-like approach via process.stdout or silent

**Patterns:**
- Output to stdout as JSON: `process.stdout.write(JSON.stringify(output));`
- Hook-specific output format: `{ hookSpecificOutput: { hookEventName: '...', additionalContext: '...' } }`
- No logging to stderr or log files (hooks must not spam output)
- Comments in code serve as documentation, not logged debug statements

## Comments

**When to Comment:**
- Every file starts with a descriptive header: `// GSD [Feature] — [Hook Type]`
- High-level purpose statement: `// Scans file content being written to .planning/ for prompt injection patterns.`
- Complex logic explained: regex patterns, threshold explanations, path traversal guards
- External issue references: `// See #775, #1162` for context on timeout guards
- Non-obvious decisions documented: `// Claude Code natively enforces read-before-edit — skip the advisory (#1984, #2344)`

**Block Comments:**
- Section markers: `// --- [section name] -------------------------------------------------------`
- Multi-line explanations for design choices use indented comments
- Indent code blocks within comments using actual indentation (no backticks)

**JSDoc/TSDoc:**
- Used selectively for functions with clear parameters
- Format: `/** description */ or /** description with @param/@return **/`
- Example in `gsd-statusline.js`:
  ```javascript
  /**
   * Walk up from dir looking for .planning/STATE.md.
   * Returns parsed state object or null.
   */
  ```

## Function Design

**Size:**
- Functions are typically 20-50 lines
- Single responsibility principle: `readGsdState()`, `parseStateMd()`, `formatGsdState()` are separate concerns
- Complex parsing broken into multiple helper functions

**Parameters:**
- Minimal parameters (typically 1-2): `readGsdState(dir)`, `parseStateMd(content)`
- No destructuring patterns used
- Object parameters preferred for multiple related values

**Return Values:**
- Early returns used extensively: `if (!condition) return null;` or `if (!condition) process.exit(0);`
- Single return type per function (object, string, boolean, or null)
- Null used for "not found" states

## Module Design

**Structure:**
- Single entry point per file: most hooks are self-contained scripts
- No classes used — functional approach with utility functions
- Constants defined at module level (top of file after imports)
- Main execution wrapped in a function: `function runStatusline() { ... }`

**Stdin Handling:**
- Consistent pattern across hooks: `process.stdin.on('data', ...)` + `process.stdin.on('end', ...)`
- Timeout guards to prevent hanging: `const stdinTimeout = setTimeout(() => process.exit(0), timeout);`
- JSON parsing of input data: `const data = JSON.parse(input);`

**Spawning Processes:**
- Used for background workers: `spawn(process.execPath, [workerPath], options)`
- Options include `detached: true`, `stdio: 'ignore'`, `windowsHide: true` for true background execution
- `.unref()` called after spawn to release parent process

## Security Conventions

**Input Validation:**
- Path traversal checks: `/[/\\]|\.\./.test(input)` pattern
- Environment variable sanitization for path construction
- Never trust session_id without validation

**Process Safety:**
- Timeout guards prevent hanging stdin: all hooks have `setTimeout(..., timeout)` guards
- Detached process spawning for background tasks to avoid parent process blocking
- Silent exit on errors to never block tool execution

**Configuration Reading:**
- Safe file existence checks: `fs.existsSync()` before reading
- Try-catch for parsing: `JSON.parse()` wrapped in try-catch
- Default values on missing config: `process.env.CLAUDECODE || undefined`

---

*Convention analysis: 2026-04-25*
