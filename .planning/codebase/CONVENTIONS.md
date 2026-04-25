# CONVENTIONS.md — Code Conventions
_Last updated: 2026-04-25_

## Language & Style

- **Vanilla JS** — no TypeScript, no transpilation
- **ES2020+** syntax — `const`/`let`, arrow functions, template literals, optional chaining where needed
- **No linter / formatter configured** — no ESLint, no Prettier, no `.editorconfig`
- **Semicolons:** used consistently throughout JS
- **Quotes:** single quotes in JS (`'jslab-ex3-code'`), double quotes in HTML attributes

## CSS Conventions

### Custom Properties (Design Tokens)
All visual values come from CSS vars defined in `:root`:
```css
:root {
  --bg:       #0a0a0a;
  --accent:   #00ff88;
  --accent-h: #00e676;
  --mono:     'JetBrains Mono', monospace;
  --radius:   6px;
}
```
Color tokens follow `--{semantic-name}` (e.g. `--fg-muted`, `--border-s`). Spacing uses explicit pixel values inline (not tokenized in most places except `styles.css`).

### Inline vs External CSS
Each HTML file contains a full `<style>` block with all page-specific styles. `public/styles.css` exists as a shared token file but is **not imported** by the HTML pages — pages redefine their own tokens inline. This is intentional (prototype pattern) but creates duplication.

### Transition Shorthand Pattern
```css
transition: background 150ms, transform 100ms;
transition: border-color 150ms, color 150ms, transform 100ms, box-shadow 150ms;
```
Always explicit property lists — no `transition: all`.

## JS Conventions

### Function Declaration Style
Named `function` declarations for page-level handlers (attached to `onclick`):
```js
function runCode() { ... }
function toggleHint() { ... }
function switchTab(btn, pane) { ... }
```

Arrow functions for inline callbacks and array methods:
```js
document.querySelectorAll('.ripple-btn').forEach(btn => { ... });
TESTS.map((t, i) => { ... });
```

### DOM Manipulation
Direct `innerHTML` assignment for output rendering (XSS-safe via `escHtml()` in `learning.html`):
```js
function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
```

### Event Binding Pattern
Mix of `onclick="..."` attributes in HTML and `addEventListener` in script blocks. Newer interaction code (ripple, resize, keyboard shortcuts) uses `addEventListener`.

### Constants
Module-level `const` for static data:
```js
const INITIAL_CODE = `...`;
const TESTS = [ ... ];
const totalExercises = 12;
```

## HTML Conventions

- `lang="pt-BR"` on `<html>` throughout
- Semantic elements: `<nav>`, `<section>`, `<footer>`, `<div>` for layout containers
- Brazilian Portuguese copy throughout UI (per design spec)
- Inline `href` links between pages (`href="learning.html"`, `href="index.html"`)

## Error Handling

In `learning.html`, user code execution is wrapped in try/catch:
```js
try {
  const fn = new Function('console', code + '\nreturn {soma, multiplica};');
  const fns = fn(fakeConsole);
  soma = fns.soma;
  multiplica = fns.multiplica;
} catch (e) {
  outputBody.innerHTML = `<div class="out-line"><span class="out-err">✗ SyntaxError: ${escHtml(e.message)}</span></div>`;
  outputStatus.innerHTML = `<span class="status-err">Erro</span>`;
  return;
}
```
Test execution also wraps each test in try/catch to capture runtime errors without crashing the test runner.

## Accessibility

- No ARIA attributes implemented
- No keyboard navigation beyond editor Tab/Ctrl+Enter
- No `alt` text on images (SVG logo is inline)
- Color contrast follows design system (white on dark) but not formally audited
