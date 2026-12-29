import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

for (const path of ['/work/', '/projects/', '/blogs/', '/contact/']) {
  test(`${path}: one main heading, marked in the menu, accessible, fits a phone`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(path);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator(`.nav__menu a[aria-current="page"]`)).toHaveAttribute('href', path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map((v) => v.id)).toEqual([]);
  });
}

test('the home page has About, Skills and Recognition and links to the other pages', async ({ page }) => {
  await page.goto('/');
  for (const name of ['About', 'Skills', 'Recognition']) {
    await expect(page.getByRole('heading', { level: 2, name })).toHaveCount(1);
  }
  for (const href of ['/work/', '/projects/', '/blogs/', '/contact/']) {
    await expect(page.getByRole('navigation', { name: 'Pages' }).locator(`a[href="${href}"]`)).toBeVisible();
  }
});
