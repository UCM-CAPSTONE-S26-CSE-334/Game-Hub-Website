const { test, expect } = require('@playwright/test');

test.describe('Game detail page — valid slug', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/gamePage?slug=ecosystem-simulation');
    await expect(page.locator('#game-hero')).toBeVisible();
  });

  test('page title includes game name', async ({ page }) => {
    await expect(page).toHaveTitle(/Ecosystem Simulation/);
  });

  test('game title renders', async ({ page }) => {
    await expect(page.locator('#game-title')).toHaveText('Ecosystem Simulation');
  });

  test('topic renders', async ({ page }) => {
    await expect(page.locator('#game-topic')).not.toBeEmpty();
  });

  test('description renders', async ({ page }) => {
    await expect(page.locator('#game-description')).not.toBeEmpty();
  });

  test('game image is present', async ({ page }) => {
    const img = page.locator('#game-image');
    await expect(img).toBeVisible();
    await expect(img).toHaveAttribute('src', /.+/);
  });

  test('Play Now button is visible and opens in new tab', async ({ page }) => {
    const btn = page.locator('#play-btn');
    await expect(btn).toBeVisible();
    await expect(btn).toHaveAttribute('target', '_blank');
    await expect(btn).toHaveAttribute('href', /.+/);
  });

  test('detailed info section renders with at least one paragraph', async ({ page }) => {
    await expect(page.locator('#detail-section')).toBeVisible();
    const paragraphs = page.locator('#detail-content p');
    expect(await paragraphs.count()).toBeGreaterThan(0);
  });

  test('feedback button is visible', async ({ page }) => {
    await expect(page.locator('#feedback-section')).toBeVisible();
    await expect(page.locator('#feedback-btn')).toBeVisible();
  });

  test('error state is hidden', async ({ page }) => {
    await expect(page.locator('#error-state')).toBeHidden();
  });
});

test.describe('Game detail page — invalid slug', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/gamePage?slug=does-not-exist');
  });

  test('error state is shown', async ({ page }) => {
    await expect(page.locator('#error-state')).toBeVisible();
  });

  test('game hero is hidden', async ({ page }) => {
    await expect(page.locator('#game-hero')).toBeHidden();
  });

  test('Back to Home link is present and points to /', async ({ page }) => {
    const link = page.locator('#error-state a');
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', '/');
  });
});

test.describe('Game detail page — missing slug param', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/gamePage');
  });

  test('error state is shown when no slug param', async ({ page }) => {
    await expect(page.locator('#error-state')).toBeVisible();
  });

  test('game hero is hidden', async ({ page }) => {
    await expect(page.locator('#game-hero')).toBeHidden();
  });
});

test.describe('Game detail page — all active games reachable', () => {
  const activeSlugs = [
    'ecosystem-simulation',
    'growth-function-fight-club',
    'calculus-combine',
    'polynomial-physics',
    'terminal-velocity',
    'agrivoltaic-farm-simulator',
    'vision-for-newbies',
  ];

  for (const slug of activeSlugs) {
    test(`${slug} loads without error state`, async ({ page }) => {
      await page.goto(`/gamePage?slug=${slug}`);
      await expect(page.locator('#game-hero')).toBeVisible({ timeout: 8000 });
      await expect(page.locator('#error-state')).toBeHidden();
    });
  }
});
