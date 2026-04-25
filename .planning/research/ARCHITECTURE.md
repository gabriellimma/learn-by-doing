# Architecture Research: Next.js Rebuild

## Integration Points
- **Client vs Server**: The IDE component (CodeMirror + Web Worker) MUST be a Client Component (`"use client"`). Curriculum data can be fetched via Server Components.
- **Data Layer**: An `ExerciseContext` or similar data structure to feed the current exercise content to the IDE.
- **Web Worker**: Needs to be instantiated carefully in Next.js to avoid SSR issues.

## Suggested Build Order
1. Scaffold Next.js app and migrate global CSS/tokens.
2. Build layout components (Header, Sidebar, SplitPane).
3. Implement CodeMirror editor component (client-side only).
4. Implement Web Worker execution engine and wire up to Editor.
5. Implement localStorage progress sync.
