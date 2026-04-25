# Phase 2: IDE UI & CodeMirror Setup - Context

**Gathered:** 2026-04-25
**Status:** Ready for planning

<domain>
## Phase Boundary

Implement the main editor workspace view (`/learning`). Scaffold the layout (sidebar, editor, console). Setup CodeMirror 6 with Next.js dynamic imports (no SSR). Implement basic IDE layout matching prototype.

</domain>

<decisions>
## Implementation Decisions

### IDE Layout Architecture
- Structure: Full-screen flex container (`h-screen overflow-hidden`) containing Topbar, Main Split (Left Panel, Resizer, Right Panel).
- State: React local state for sidebar width, active tabs, and code content (for now).
- Routing: `app/learning/page.tsx` will host the IDE.

### CodeMirror 6 Setup
- Package: `@uiw/react-codemirror` for React integration, plus `@codemirror/lang-javascript`.
- Rendering: Must be wrapped in `next/dynamic` with `ssr: false` to prevent hydration errors and window-is-undefined errors.
- Theming: Custom CodeMirror theme matching the CSS variables from Phase 1 (`var(--bg)`, `var(--elevated)`).

### Resizer Implementation
- Simple React `onMouseDown`, `onMouseMove`, `onMouseUp` bound to `document` when resizing is active, storing width in a React `useState`.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- Global CSS tokens in `app/globals.css`.
- The prototype HTML structure in `public/learning.html` provides the exact DOM and class names to port.

</code_context>

<specifics>
## Specific Ideas

- The console output will remain a static mock for now (to be wired to the Web Worker in Phase 3).
- The curriculum data (lesson text) will also be static mock data for now (to be wired in Phase 4).

</specifics>
