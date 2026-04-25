# CONCERNS.md — Technical Concerns
_Last updated: 2026-04-25_

## Security

### Critical: No Sandbox Timeout
**File:** `public/learning.html`
**Risk:** HIGH
```js
const fn = new Function('console', code + '\nreturn {soma, multiplica};');
```
User code runs in `new Function()` with no timeout. An infinite loop (`while(true){}`) will freeze the browser tab permanently. Needs a Web Worker with a kill mechanism before any public deployment.

### Moderate: `innerHTML` with User Output
**File:** `public/learning.html`
User-provided code errors are sanitized via `escHtml()`, but test descriptions (developer-controlled) are rendered without escaping — acceptable since they're static strings, but the pattern should stay consistent.

### Low: No CSP Headers
No Content-Security-Policy configured. As a static site without a server, this requires server-level config when deployed (e.g., Netlify `_headers`, Vercel `vercel.json`).

## Technical Debt

### CSS Duplication
**Files:** `public/index.html`, `public/learning.html`, `public/styles.css`
All CSS custom properties (`:root` tokens) are redefined inline in each HTML file rather than imported from `styles.css`. If a design token changes, it must be updated in 3 places. `styles.css` is not linked from any HTML file currently.

**Fix:** Add `<link rel="stylesheet" href="styles.css">` to both HTML files and remove the duplicate `:root` blocks from inline styles.

### Hardcoded Exercise Content
**File:** `public/learning.html`
Lesson text, code scaffold, TESTS array, and exercise title are all hardcoded in the HTML. Adding a second exercise requires a new page or a significant refactor to a data-driven approach.

### `package.json` Declares `"main": "index.js"` But No `index.js` Exists
Minor inconsistency — the file doesn't exist and isn't needed for a static site.

### `contenteditable` Code Editor
The editor uses `contenteditable` which has known issues: browser-inserted HTML (bold, italic, smart quotes on some OSes), inconsistent paste behavior, no undo history beyond browser default. For real use, replace with CodeMirror 6 or Monaco Editor.

## Performance

- Fonts loaded from Google CDN (2 font families × 4 weights = 8 requests). Could be self-hosted or subset.
- No lazy loading — single-page load with all content visible immediately (acceptable at this scale).
- No image optimization concerns (only SVG logo).

## Scalability

- **No routing:** Each new exercise would be a new HTML file or require building a JS router.
- **No data layer:** Exercise content is presentation-coupled — can't query, filter, or sequence exercises programmatically.
- **No user state:** Progress is only tracked for exercise 3 via localStorage. Multi-exercise progress requires a backend or more structured localStorage schema.
- **No module system:** All JS is inline — adding complex logic will become unmanageable without a build tool.

## Browser Compatibility

- `backdrop-filter` (nav blur) not supported in some older browsers — degrades gracefully (nav still readable).
- `contenteditable` behavior varies by browser (see editor concern above).
- `new Function()` is universally supported.
- CSS custom properties are universally supported in modern browsers.

## Fragile Areas

| Area | Why Fragile |
|------|-------------|
| Exercise test runner | Tightly coupled to function names `soma`/`multiplica` — each exercise needs its own function signature mapping |
| Resizable pane | Mouse event listeners on `document` — could conflict if other global listeners are added |
| Line number sync | Based on `textContent.split('\n').length` — breaks if `contenteditable` inserts `<br>` or `<div>` instead of `\n` (browser-dependent) |
