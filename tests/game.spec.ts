import { test, expect, type Page } from '@playwright/test';

const game = (page: Page) => page.locator('.game');

async function walk(page: Page, key: 'ArrowLeft' | 'ArrowRight', to: number) {
  await page.keyboard.down(key);
  await page.waitForFunction(
    ([to, right]) => {
      const x = Number(document.querySelector<HTMLElement>('.game')!.dataset.x);
      return right ? x >= to : x <= to;
    },
    [to, key === 'ArrowRight'] as const,
  );
  await page.keyboard.up(key);
}

test('the game can be played to the end, and each success gives XP', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await game(page).scrollIntoViewIfNeeded();
  await expect(game(page)).toHaveAttribute('data-xp', '0');
  await page.locator('.game__frame').focus();

  await walk(page, 'ArrowRight', 122);
  await expect(page.getByText('whois JSON ?')).toBeVisible();
  await page.keyboard.press('Space');
  await expect(game(page)).toHaveAttribute('data-xp', '10');

  await walk(page, 'ArrowRight', 192);
  await page.keyboard.press('2'); // try harder: no XP
  await expect(page.getByText('Grrr!')).toBeVisible();
  await expect(game(page)).toHaveAttribute('data-xp', '10');
  await page.getByRole('button', { name: '1) Better Call Sam' }).click();
  await expect(game(page)).toHaveAttribute('data-xp', '20');

  await walk(page, 'ArrowRight', 332);
  await expect(page.getByText('How to turn this on ?')).toBeVisible();
  await page.keyboard.press('Space');
  await expect(game(page)).toHaveAttribute('data-xp', '30');
  await expect(page.getByText('Everything connected.')).toBeVisible();

  await page.keyboard.press('r');
  await expect(game(page)).toHaveAttribute('data-xp', '0');
  expect(errors, errors.join('\n')).toEqual([]);
});

test('the game leaves the keyboard to the page until it is chosen', async ({ page }) => {
  await page.goto('/');
  await game(page).scrollIntoViewIfNeeded();
  await expect(game(page)).toHaveAttribute('data-x', '16');
  const before = await page.evaluate(() => scrollY);
  await page.keyboard.press('Space');
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before);
});
