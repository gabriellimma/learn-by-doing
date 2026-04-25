# Stack Research: Next.js Rebuild

## Recommended Stack
- **Framework**: Next.js (App Router recommended for modern defaults).
- **UI Library**: React (Server Components for static curriculum pages, Client Components for interactive IDE).
- **Editor**: CodeMirror 6 (Explicitly chosen in PROJECT.md constraints over Monaco for performance and bundle size).
- **State Management**: React Context or Zustand (localStorage sync required for progress tracking).
- **Styling**: Vanilla CSS Modules to preserve the existing JSLab design system and tokens.
- **Execution**: Web Workers (native browser feature, no extra library needed).
