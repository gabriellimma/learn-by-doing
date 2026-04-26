---
status: testing
phase: 02-IDE
source: walkthrough.md
started: 2026-04-25T02:35:00-03:00
updated: 2026-04-25T02:35:00-03:00
---

## Current Test

number: 1
name: Topbar breadcrumbs and progress
expected: |
  The topbar should display "Módulo 01" and "Exercício 3 — Funções básicas".
  It should show progress "3 / 12" and have navigation buttons "← Anterior" and "Próximo →".
awaiting: user response

## Tests

### 1. Topbar breadcrumbs and progress
expected: The topbar should display "Módulo 01", "Exercício 3", progress "3 / 12", and navigation buttons.
result: [pending]

### 2. LeftPanel tabs and hints
expected: Clicking "Testes" tab should show "Casos de teste". Clicking "Ver dica" should reveal hint text and change button to "Esconder dica".
result: [pending]

### 3. RightPanel actions
expected: Action buttons "↺ Resetar", "Limpar tudo", and "▶ Executar" should be visible above the code editor.
result: [pending]

### 4. CodeEditor mounting
expected: CodeMirror editor should load, display JS syntax highlighting, and show the initial `function soma(a, b)` code block.
result: [pending]

### 5. Resizer handle
expected: There should be a draggable handle between the LeftPanel and RightPanel allowing width adjustment.
result: [pending]

## Summary

total: 5
passed: 0
issues: 0
pending: 5
skipped: 0

## Gaps

