const { test, expect } = require('@playwright/test');

test.describe('Topics page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/topics');
  });

  test('page title is correct', async ({ page }) => {
    await expect(page).toHaveTitle('Game Topics - STEM Game Hub');
  });

  test('topic sections render after load', async ({ page }) => {
    const sections = page.locator('#topics-root .topic-section');
    await expect(sections.first()).toBeVisible();
    expect(await sections.count()).toBeGreaterThan(0);
  });

  test('all expected topics are present', async ({ page }) => {
    const sections = page.locator('#topics-root .topic-section');
    await expect(sections.first()).toBeVisible();

    const topics = await sections.evaluateAll(els =>
      els.map(el => el.getAttribute('data-topic'))
    );
    expect(topics).toContain('Math');
    expect(topics).toContain('Natural Science');
  });

  test('each topic section has at least one game card', async ({ page }) => {
    const sections = page.locator('#topics-root .topic-section');
    await expect(sections.first()).toBeVisible();

    const count = await sections.count();
    for (let i = 0; i < count; i++) {
      const cards = sections.nth(i).locator('.game-card');
      expect(await cards.count()).toBeGreaterThan(0);
    }
  });

  test('inactive game (slope-car-game) is not shown', async ({ page }) => {
    const cards = page.locator('#topics-root .game-card');
    await expect(cards.first()).toBeVisible();

    const slugs = await cards.evaluateAll(els =>
      els.map(el => el.getAttribute('data-slug'))
    );
    expect(slugs).not.toContain('slope-car-game');
  });

  test('search filters by topic name', async ({ page }) => {
    const sections = page.locator('#topics-root .topic-section');
    await expect(sections.first()).toBeVisible();

    const input = page.locator('header .search-bar input');
    await input.fill('math');
    await input.press('Enter');

    const visibleSections = page.locator('#topics-root .topic-section:visible');
    await expect(visibleSections).toHaveCount(1);
    await expect(visibleSections.first()).toHaveAttribute('data-topic', 'Math');
  });

  test('search with no match hides all topic sections', async ({ page }) => {
    const sections = page.locator('#topics-root .topic-section');
    await expect(sections.first()).toBeVisible();

    await page.locator('header .search-bar input').fill('xyznonexistent123');
    await page.locator('header .search-bar button').click();

    const visible = page.locator('#topics-root .topic-section:visible');
    await expect(visible).toHaveCount(0);
  });

  test('clicking a game card navigates to game detail page', async ({ page }) => {
    const cards = page.locator('#topics-root .game-card');
    await expect(cards.first()).toBeVisible();

    const slug = await cards.first().getAttribute('data-slug');
    await cards.first().click();

    await expect(page).toHaveURL(new RegExp(`/gamePage\\?slug=${slug}`));
  });
});
