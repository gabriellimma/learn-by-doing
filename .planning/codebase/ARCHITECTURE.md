# ARCHITECTURE.md — System Architecture
_Last updated: 2026-04-25_

## Pattern

**Static multi-page application (MPA)** — two HTML pages linked by `<a href>` tags. No SPA router, no component framework. Each page is self-contained with its own inline CSS and JS.

## Pages / Entry Points

| File | Route | Purpose |
|------|-------|---------|
| `public/index.html` | `/` | Landing page — marketing, feature overview, module grid |
| `public/learning.html` | `/learning.html` | Learning screen — IDE + exercise content |

## Data Flow

```
Browser
  └── index.html (static)
       └── links to → learning.html
                        └── inline JS state machine
                             ├── INITIAL_CODE (hardcoded string)
                             ├── TESTS array (hardcoded)
                             ├── localStorage.getItem/setItem (persistence)
                             └── new Function() sandbox (code execution)
```

## Layers

| Layer | Implementation |
|-------|---------------|
| Presentation | Inline HTML + CSS per page |
| Interaction | Inline `<script>` per page |
| State | JS module-level variables + localStorage |
| Code execution | `new Function('console', code + '\nreturn {...}')` |
| Persistence | `localStorage` (key: `jslab-ex3-code`) |

## Key Abstractions

### Code Execution Sandbox (`public/learning.html`)
```js
const fn = new Function('console', code + '\nreturn {soma, multiplica};');
const fns = fn(fakeConsole);
```
User code is wrapped in a `Function` constructor, given a fake `console` object to capture `console.log` output, and expected to expose named function exports. Tests then call those functions.

### Ripple Effect (both pages)
```js
document.querySelectorAll('.ripple-btn').forEach(btn => {
  btn.addEventListener('click', function(e) {
    // Creates a .ripple span, positioned at click coords, removed after animation
  });
});
```
Reusable click-ripple pattern applied to any element with `.ripple-btn` class + `data-ripple="rgba(...)"` attribute.

### Resizable Split Pane (`public/learning.html`)
```js
resizer.addEventListener('mousedown', ...) // starts resize
document.addEventListener('mousemove', ...) // updates left panel width
document.addEventListener('mouseup', ...)   // ends resize
```
Mouse-drag resize between left explanation panel and right IDE panel. Clamped to 280px–65vw.

## Coupling

- Landing and learning pages are loosely coupled — only by `href` links.
- All exercise content (code, tests, lesson text) is hardcoded inline in `learning.html`. No data layer yet.
- No shared JS modules between pages — each page is fully self-contained.

## Scalability Gaps

- Exercise content is hardcoded — adding more exercises requires duplicating/editing HTML
- No routing — each new exercise would need its own page or a JS router
- `new Function()` sandbox has no timeout / infinite-loop protection
- Tests are coupled to specific exported function names (`soma`, `multiplica`)
