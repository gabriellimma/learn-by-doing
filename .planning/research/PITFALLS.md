# Pitfalls Research: Next.js Rebuild

## Warning Signs & Prevention
- **SSR Mismatches**: CodeMirror and Web Workers rely on the `window` object. 
  - *Prevention*: Use Next.js dynamic imports (`next/dynamic`) with `ssr: false` for the Editor component.
- **Web Worker Bundling**: Next.js sometimes struggles with worker files.
  - *Prevention*: Use standard Next.js 14 Web Worker patterns (`new Worker(new URL('./worker.js', import.meta.url))`).
- **State Stale-ness**: Syncing between React state and CodeMirror state can lead to glitches if not handled properly.
  - *Prevention*: Keep CodeMirror uncontrolled as much as possible, or use proper extension sync techniques.
