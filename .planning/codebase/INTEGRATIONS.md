# INTEGRATIONS.md — External Integrations
_Last updated: 2026-04-25_

## External Services

| Service | Type | Usage | Files |
|---------|------|-------|-------|
| Google Fonts | CDN | JetBrains Mono + Inter font loading | All HTML files (link tag) |

## Databases

None. No database. State is persisted only in browser `localStorage`.

## Auth

None. No authentication. The platform is described as "sem cadastro necessário" (no sign-up required).

## APIs

None currently integrated. No HTTP calls to backend APIs.

## Analytics / Monitoring

None.

## Payment / Billing

None.

## Build / CI

None configured. No CI pipeline, no deployment scripts.

## localStorage Keys

| Key | Value | Set In |
|-----|-------|--------|
| `jslab-ex3-code` | User's editor code for exercise 3 | `public/learning.html` |

## Future Integration Points

The prototype references `learning.html` as the CTA destination from the landing page. Real implementation will need:
- Backend or static data layer for exercise content
- User progress persistence (currently only localStorage for exercise 3)
- Potentially: auth, progress sync, leaderboard
