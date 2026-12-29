import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const URL = '/blogs/build-with-a-spine/';

/** Boxes and lines still hidden or unfinished in the drawing that is showing. */
const unfinished = (page: Page) =>
  page.evaluate(() => {
    const svg = [...document.querySelectorAll('svg.pipe')].find((s) => getComputedStyle(s).display !== 'none')!;
    const nodes = [...svg.querySelectorAll('g[data-node]')].filter((n) => getComputedStyle(n).opacity !== '1');
    const edges = [...svg.querySelectorAll('path[data-edge]')].filter(
      (e) => e.getAttribute('mask') || (e as SVGPathElement).style.strokeDashoffset,
    );
    return nodes.length + edges.length;
  });

for (const [name, viewport] of [
  ['desktop', { width: 1280, height: 900 }],
  ['phone', { width: 390, height: 844 }],
] as const) {
  test(`story page on ${name}: diagram plays, then the dot travels`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize(viewport);
    await page.goto(URL);

    expect(await unfinished(page)).toBeGreaterThan(0);
    await page.locator('.pipewrap').scrollIntoViewIfNeeded();
    await page.evaluate(() => document.querySelector('.pipewrap')!.scrollIntoView());
    await expect(page.locator('.pipe-dot')).toHaveCount(2, { timeout: 12000 });
    await expect.poll(() => unfinished(page)).toBe(0);

    // Nothing sticks out sideways.
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(errors, errors.join('\n')).toEqual([]);
  });

  test(`story page on ${name}: no serious accessibility violations`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(URL);
    await page.locator('details').evaluateAll((all) => all.forEach((d) => ((d as HTMLDetailsElement).open = true)));
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map((v) => ({ id: v.id, at: v.nodes.map((n) => n.target.join(' ')) }))).toEqual([]);
  });
}

test('story page with reduced motion: finished drawing, no dot', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(URL);
  expect(await unfinished(page)).toBe(0);
  await page.evaluate(() => document.querySelector('.pipewrap')!.scrollIntoView());
  await page.waitForTimeout(1000);
  await expect(page.locator('.pipe-dot')).toHaveCount(0);
});

test('Blogs lists the story and the fraud-scoring write-up', async ({ page }) => {
  await page.goto('/blogs/');
  const blogs = page.locator('section:has(#blogs)');
  await expect(blogs.locator('article')).toHaveCount(2);
  await expect(blogs.locator(`a[href="${URL}"]`)).toHaveCount(1);
  await expect(blogs).toContainText('EdTech Fraud Risk-Scoring System');
  await page.goto('/projects/');
  await expect(page.locator('main')).not.toContainText('EdTech Fraud');
});

test('a project on GitHub shows the logo by its link', async ({ page }) => {
  await page.goto('/projects/');
  const link = page.locator('a.pcard__link[href^="https://github.com/"]').first();
  await expect(link.getByRole('img', { name: 'GitHub' })).toBeVisible();
  await expect(link).toContainText('View project');
});
