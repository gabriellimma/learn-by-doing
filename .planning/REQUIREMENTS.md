# Requirements

## Milestone v1.0 Requirements

### Core Platform (PLAT)
- [ ] **PLAT-01**: User can load the platform as a fast, component-based Next.js application.
- [ ] **PLAT-02**: User experiences the exact same dark terminal aesthetic from the prototype (CSS tokens preserved).
- [ ] **PLAT-03**: User can view the landing page with hero, feature overview, and module grid.

### IDE & Execution (IDE)
- [ ] **IDE-01**: User can edit JavaScript code in a CodeMirror 6 editor with syntax highlighting.
- [ ] **IDE-02**: User can execute their code in the browser and view the output.
- [ ] **IDE-03**: User is protected from infinite loops via a Web Worker execution sandbox (timeout enforced).

### Curriculum & Navigation (CURR)
- [ ] **CURR-01**: User can read structured exercise content decoupled from the UI components.
- [ ] **CURR-02**: User can navigate to the previous or next exercise within a topic.
- [ ] **CURR-03**: User can jump directly to any topic without being forced to start at zero.

### Progress Tracking (PROG)
- [ ] **PROG-01**: User's completed exercises are automatically saved in `localStorage`.
- [ ] **PROG-02**: User can visually see their completion status across exercises and topics.

## Future Requirements
- Python exercises (v2)

## Out of Scope
- User accounts / auth — v1 is anonymous, progress in localStorage
- Backend API — v1 is pure frontend
- Competitive features (leaderboards) — anti-competitive identity
- Video content — code-first
- Mobile app — web-first responsive browser is sufficient
- AI-generated hints — human-authored for quality control

## Traceability

- **PLAT-01** -> Phase 1
- **PLAT-02** -> Phase 1
- **PLAT-03** -> Phase 1
- **IDE-01** -> Phase 2
- **IDE-02** -> Phase 3
- **IDE-03** -> Phase 3
- **CURR-01** -> Phase 4
- **CURR-02** -> Phase 4
- **CURR-03** -> Phase 4
- **PROG-01** -> Phase 5
- **PROG-02** -> Phase 5
