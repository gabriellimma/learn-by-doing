import { test, expect } from '@playwright/test';

test.describe('Sandbox Execution Engine (Phase 3)', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to a specific lesson page
    await page.goto('http://localhost:3000/learning/m1/l1');
    
    // Wait for the editor to be visible to ensure hydration is complete
    await expect(page.locator('.cm-content')).toBeVisible();
  });

  // Helper to inject code into CodeMirror
  async function injectCode(page: any, code: string) {
    const editor = page.locator('.cm-content');
    await editor.click();
    
    // Use the appropriate modifier for the OS
    const modifier = process.platform === 'darwin' ? 'Meta' : 'Control';
    await page.keyboard.press(`${modifier}+a`);
    await page.keyboard.press('Backspace');
    
    // Insert the new code
    await page.keyboard.insertText(code);
  }

  test('console.log captures string outputs correctly', async ({ page }) => {
    await injectCode(page, 'console.log("hello test");');
    
    const runBtn = page.getByRole('button', { name: '▶ Executar' });
    await runBtn.click();
    
    // Verify output appears in console
    const outputPanel = page.locator('div[class*="outputBody"]');
    await expect(outputPanel).toContainText('hello test');
  });

  test('returning a value displays it in the console', async ({ page }) => {
    await injectCode(page, 'return 42;');
    
    const runBtn = page.getByRole('button', { name: '▶ Executar' });
    await runBtn.click();
    
    const outputPanel = page.locator('div[class*="outputBody"]');
    // Check that the return value 42 is rendered
    await expect(outputPanel).toContainText('42');
  });

  test('execution catches ReferenceErrors', async ({ page }) => {
    await injectCode(page, 'foo();');
    
    const runBtn = page.getByRole('button', { name: '▶ Executar' });
    await runBtn.click();
    
    const outputPanel = page.locator('div[class*="outputBody"]');
    // Check for ReferenceError
    await expect(outputPanel).toContainText('ReferenceError: foo is not defined');
  });

  test('infinite loop triggers timeout error', async ({ page }) => {
    await injectCode(page, 'while(true) {}');
    
    const runBtn = page.getByRole('button', { name: '▶ Executar' });
    await runBtn.click();
    
    const outputPanel = page.locator('div[class*="outputBody"]');
    
    // This requires waiting for the 1500ms timeout
    // Playwright's expect with toContainText will auto-poll up to 5000ms
    await expect(outputPanel).toContainText('Timeout Error: Maximum execution time');
  });

  test('Limpar tudo clears the console', async ({ page }) => {
    await injectCode(page, 'console.log("temp log");');
    
    const runBtn = page.getByRole('button', { name: '▶ Executar' });
    await runBtn.click();
    
    const outputPanel = page.locator('div[class*="outputBody"]');
    await expect(outputPanel).toContainText('temp log');
    
    // Click clear
    const clearBtn = page.getByRole('button', { name: 'Limpar tudo' });
    await clearBtn.click();
    
    // Verify console resets to default muted placeholder
    await expect(outputPanel).toContainText('Execute o código para ver o resultado');
    await expect(outputPanel).not.toContainText('temp log');
  });
});
