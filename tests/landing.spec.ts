import { test, expect } from '@playwright/test';

test.describe('Landing Page', () => {
  test.beforeEach(async ({ page }) => {
    // Go to the starting url before each test.
    await page.goto('http://localhost:3000/');
  });

  test('Hero component renders headline and links to learning', async ({ page }) => {
    // Expect a title "to contain" a substring.
    await expect(page.locator('h1')).toContainText('Aprenda JavaScript');

    // Find the "Comece agora" link inside the heroActions
    const ctaLink = page.locator('section').first().getByRole('link', { name: 'Comece agora' });
    await expect(ctaLink).toBeVisible();
    await expect(ctaLink).toHaveAttribute('href', '/learning');
  });

  test('Hero "▶ Executar" button temporarily changes state', async ({ page }) => {
    // Find the button by a stable class name pattern instead of text, 
    // because its text will change and break text-based locators.
    const runBtn = page.locator('button[class*="runBtn"]');
    await expect(runBtn).toBeVisible();
    await expect(runBtn).toContainText('▶ Executar');

    // Force click to ensure it registers even if behind the glow
    await runBtn.click({ force: true });

    // Immediately after click, it should change to ▶ 5
    await expect(runBtn).toContainText('▶ 5');

    // Playwright will auto-retry up to 5s, so we don't need a hard sleep.
    // It will wait for the React timeout (1500ms) to revert the text naturally.
    await expect(runBtn).toContainText('▶ Executar');
  });

  test('Nav component renders logo and Footer renders GitHub link', async ({ page }) => {
    const nav = page.locator('nav');
    await expect(nav).toBeVisible();

    // Check for the "JS" badge text
    const logoBadge = nav.getByText('JS', { exact: true });
    await expect(logoBadge).toBeVisible();

    const githubLink = page.locator('footer').getByRole('link', { name: /GitHub/i });
    await expect(githubLink).toBeVisible();
    await expect(githubLink).toHaveAttribute('href', '#');
  });

  test('ModuleGrid renders Módulo 01 with correct badge', async ({ page }) => {
    // The first module is "Módulo 01" and "Fundamentos"
    // We look specifically for the card div containing the label and name
    const module1 = page.locator('div[class*="modCard"]').filter({ hasText: 'Módulo 01' }).first();
    await expect(module1).toBeVisible();

    // Check for the Available badge inside THIS specific module card
    const badge = module1.getByText('Disponível');
    await expect(badge).toBeVisible();

    // Check that it has the active class (the grid will make it active by default)
    await expect(module1).toHaveClass(/modCardActive/);
  });
});
