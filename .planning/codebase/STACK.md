# STACK.md — Technology Stack
_Last updated: 2026-04-25_

## Runtime & Language

| Layer | Technology |
|-------|-----------|
| Language | HTML5, CSS3, vanilla JavaScript (ES2020+) |
| Runtime | Browser (no server-side runtime) |
| Module system | None (plain scripts, `commonjs` declared in package.json but unused) |
| Package manager | npm (no dependencies installed) |

## Project Structure Type

**Static site** — pure HTML/CSS/JS with no build step, no bundler, no framework. Files are served directly from `public/`.

## Dependencies

`package.json` declares no runtime or dev dependencies. The project relies entirely on CDN-loaded resources:

| Resource | Source | Purpose |
|----------|--------|---------|
| JetBrains Mono | `fonts.googleapis.com` | Display + code font |
| Inter | `fonts.googleapis.com` | Body/UI font |

## Configuration Files

| File | Purpose |
|------|---------|
| `package.json` | Minimal npm manifest — name, version, license only. No scripts beyond a stub `test`. |

## Browser APIs Used

- `localStorage` — persists editor code across sessions (`jslab-ex3-code` key)
- `contenteditable` — in-browser code editor
- `new Function()` — sandboxed code execution for running user exercises
- `window.getSelection()` / `Range` — Tab key indentation in editor
- CSS `backdrop-filter` — frosted-glass nav
- CSS custom properties (variables) throughout

## Fonts & Assets

| Asset | Path |
|-------|------|
| Logo SVG | `public/assets/logo.svg` |
| Google Fonts | CDN (JetBrains Mono 400/500/600/700, Inter 400/500/600/700) |

## CSS Approach

- Inline `<style>` blocks per HTML file (no external framework)
- Shared token file: `public/styles.css` (design system variables, button/badge/card base styles)
- CSS custom properties for all design tokens (colors, spacing, typography, radii)
- No preprocessor (no Sass/Less)
- No utility framework (no Tailwind)
