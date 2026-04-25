import { test, expect } from '@playwright/test';

test.describe('IDE Workspace (Phase 2)', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the learning page
    await page.goto('http://localhost:3000/learning');
  });

  test('Topbar renders breadcrumbs and progress', async ({ page }) => {
    // Scope our search specifically to the topbar container
    const topbar = page.locator('div[class*="topbar"]').first();

    // Check breadcrumbs inside the topbar
    await expect(topbar.getByText('Módulo 01')).toBeVisible();
    await expect(topbar.getByText('Exercício 3 — Funções básicas')).toBeVisible();

    // Check progress
    await expect(topbar.getByText('3 / 12')).toBeVisible();

    // Check navigation buttons
    await expect(topbar.getByRole('button', { name: '← Anterior' })).toBeVisible();
    await expect(topbar.getByRole('button', { name: 'Próximo →' })).toBeVisible();
  });

  test('LeftPanel tab switching and hint toggling works', async ({ page }) => {
    // Default tab should be lesson, check for the title
    await expect(page.getByText('Sua tarefa')).toBeVisible();

    // Switch to tests tab
    const testsTab = page.getByRole('button', { name: 'Testes' });
    await testsTab.click();
    await expect(page.getByText('Casos de teste')).toBeVisible();

    // Switch back to lesson tab
    const lessonTab = page.getByRole('button', { name: 'Lição' });
    await lessonTab.click();

    // Test hint toggling
    const hintBtn = page.getByRole('button', { name: 'Ver dica' });
    await expect(hintBtn).toBeVisible();
    await hintBtn.click();

    // The hint text should become visible
    await expect(page.getByText('Use a palavra-chave return')).toBeVisible();

    // The button text should change to 'Esconder dica'
    await expect(page.getByRole('button', { name: 'Esconder dica' })).toBeVisible();
  });

  test('RightPanel actions render correctly', async ({ page }) => {
    // Check file tab
    await expect(page.getByText('exercicio-03.js')).toBeVisible();

    // Check action buttons
    await expect(page.getByRole('button', { name: '↺ Resetar' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Limpar tudo' })).toBeVisible();
    await expect(page.getByRole('button', { name: '▶ Executar' })).toBeVisible();
  });

  test('CodeEditor mounts without SSR issues', async ({ page }) => {
    // CodeMirror injects elements with .cm-editor and .cm-content classes
    const editor = page.locator('.cm-editor');
    await expect(editor).toBeVisible();

    const content = page.locator('.cm-content');
    await expect(content).toBeVisible();

    // Verify initial code is present
    await expect(content).toContainText('function soma(a, b)');
  });

  test('Resizer handle is present in the layout', async ({ page }) => {
    // The resizer handle is a div between the left and right panels
    const resizer = page.locator('div[class*="resizeHandle"]');
    await expect(resizer).toBeVisible();
  });
});
