# Phase 1: Next.js Foundation & Landing Page - Context

**Gathered:** 2026-04-25
**Status:** Ready for planning

<domain>
## Phase Boundary

Setup Next.js, port CSS tokens, build landing page.

</domain>

<decisions>
## Implementation Decisions

### Next.js Setup & Styling Strategy
- Language: TypeScript — better for component scale
- Routing: App Router (`app/`) — modern standard
- Styling: Vanilla CSS Modules — keeps prototype tokens

### Landing Page Layout
- Hero Design: Port exactly from HTML prototype
- Grid Data Source: Hardcoded JSON in component for v1
- Responsiveness: Mobile-first media queries via CSS Modules

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- None (creating new Next.js structure to replace prototype)

### Established Patterns
- Dark terminal aesthetic (#0a0a0a background, #00ff88 accent)
- JetBrains Mono for display/code, Inter for prose

### Integration Points
- Root layout (`app/layout.tsx`) will hold global CSS and fonts.
- `app/page.tsx` will hold the landing page.

</code_context>

<specifics>
## Specific Ideas

No specific requirements — open to standard approaches

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>
