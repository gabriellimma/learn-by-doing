# Features Research: Next.js Rebuild

## Table Stakes
- Component-based architecture replacing monolithic HTML/JS.
- Routing system for exercises and topics (e.g., `/topic/[topicId]/exercise/[exerciseId]`).
- Persistent state management (syncing progress with localStorage).
- Responsive split-pane layout for the IDE.

## Differentiators
- Fast, instant feedback loop (browser-based execution without server roundtrips).
- Web Worker sandbox to prevent infinite loops from freezing the main thread.

## Dependencies on Existing
- Must reuse the existing CSS tokens, dark terminal aesthetic, and JSLab branding.
