const { test, expect } = require('@playwright/test');

test.describe('Home page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('page title is correct', async ({ page }) => {
    await expect(page).toHaveTitle('STEM Game Hub');
  });

  test('game cards render after load', async ({ page }) => {
    const cards = page.locator('#featured-games .game-card');
    await expect(cards.first()).toBeVisible();
    await expect(cards).toHaveCount(await cards.count()); // at least 1
    expect(await cards.count()).toBeGreaterThan(0);
  });

  test('inactive game (slope-car-game) is not shown', async ({ page }) => {
    const cards = page.locator('#featured-games .game-card');
    await expect(cards.first()).toBeVisible();
    const slugs = await cards.evaluateAll(els =>
      els.map(el => el.getAttribute('data-slug'))
    );
    expect(slugs).not.toContain('slope-car-game');
  });

  test('search filters cards by title (partial, case-insensitive)', async ({ page }) => {
    const cards = page.locator('#featured-games .game-card');
    await expect(cards.first()).toBeVisible();

    const input = page.locator('header .search-bar input');
    await input.fill('ecosystem');
    await input.press('Enter');

    const visible = page.locator('#featured-games .game-card:visible');
    await expect(visible).toHaveCount(1);
    await expect(visible.first()).toContainText('Ecosystem Simulation');
  });

  test('search with no match hides all cards', async ({ page }) => {
    const cards = page.locator('#featured-games .game-card');
    await expect(cards.first()).toBeVisible();

    await page.locator('header .search-bar input').fill('xyznonexistent123');
    await page.locator('header .search-bar button').click();

    const visible = page.locator('#featured-games .game-card:visible');
    await expect(visible).toHaveCount(0);
  });

  test('clearing search restores all cards', async ({ page }) => {
    const cards = page.locator('#featured-games .game-card');
    await expect(cards.first()).toBeVisible();
    const totalCount = await cards.count();

    const input = page.locator('header .search-bar input');
    await input.fill('ecosystem');
    await input.press('Enter');
    await input.fill('');
    await input.press('Enter');

    const visible = page.locator('#featured-games .game-card:visible');
    await expect(visible).toHaveCount(totalCount);
  });

  test('clicking a game card navigates to game detail page', async ({ page }) => {
    const cards = page.locator('#featured-games .game-card');
    await expect(cards.first()).toBeVisible();

    const slug = await cards.first().getAttribute('data-slug');
    await cards.first().click();

    await expect(page).toHaveURL(new RegExp(`/gamePage\\?slug=${slug}`));
  });
});
