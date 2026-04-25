# Research Summary: Next.js Rebuild

## Synthesized Findings

### Stack Additions
- Next.js (App Router), React, CodeMirror 6 (Client Component), Zustand/React Context (for localStorage sync). Vanilla CSS Modules to map existing design tokens.

### Feature Table Stakes
- Component-based split-pane IDE, Next.js routing for topics/exercises, Web Worker sandbox for infinite loop protection, and local state persistence.

### Watch Out For
- **SSR Issues**: CodeMirror and Web Workers must not run on the server. Use `next/dynamic` with `ssr: false`.
- **Worker Bundling**: Follow Next.js conventions for Web Workers to avoid build errors.
- **State Sync**: Carefully manage the boundary between React state and CodeMirror's internal state to prevent cursor jumping or stale data.
