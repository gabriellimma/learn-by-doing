# Phase 6 Plan: Completion Popup & Module 02

Implement a "Congratulations" popup that appears upon lesson completion and populate **Módulo 02: Condicionais** with 10 new lessons.

## User Review Required

> [!IMPORTANT]
> The automatic 2-second navigation from Phase 4 will be disabled in favor of the Success Modal to give users time to celebrate and choose their next step.

## Proposed Changes

### [IDE Components]

#### [NEW] [SuccessModal.tsx](file:///Users/gabriel/Code/github.com/learn-by-doing/components/ide/SuccessModal.tsx)
- Create a functional component using `framer-motion` for smooth animations.
- Features: "Parabéns!" heading, lesson completion message, and two buttons: "Continuar" (Próximo) and "Revisar" (Close modal).

#### [NEW] [SuccessModal.module.css](file:///Users/gabriel/Code/github.com/learn-by-doing/components/ide/SuccessModal.module.css)
- Implement a glassmorphism design for the modal.
- Use CSS variables for consistent branding.

#### [MODIFY] [page.tsx](file:///Users/gabriel/Code/github.com/learn-by-doing/app/learning/%5BmoduleId%5D/%5BlessonId%5D/page.tsx)
- Add `isModalOpen` state.
- Update `handleTestResults` to trigger the modal instead of the 2s timer.
- Pass `nextUrl` to the modal for navigation.

### [Curriculum Data]

#### [MODIFY] [curriculum.ts](file:///Users/gabriel/Code/github.com/learn-by-doing/lib/curriculum.ts)
- Add Module 2: "Condicionais".
- Author 10 lessons with progressive difficulty.

## Verification Plan

### Automated Tests
- No automated tests required for these UI/Content changes.

### Manual Verification
- [ ] Complete l10 of Module 1 -> Verify modal shows "Ver Resumo" or similar logic if no next lesson.
- [ ] Complete any lesson l1-l9 -> Verify modal shows "Próximo" and navigates correctly.
- [ ] Verify Module 2 lessons load correctly with "Intermediário" tag.
