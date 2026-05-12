const { test, expect } = require('@playwright/test');

test.describe('Navigation', () => {
  test('logo link returns to home', async ({ page }) => {
    await page.goto('/about');
    await page.locator('header').locator('a').locator('span.logo').click();
    await expect(page).toHaveURL('/');
  });

  test('Topics nav link navigates to /topics', async ({ page }) => {
    await page.goto('/');
    await page.locator('.nav-links a[href="/topics"]').click();
    await expect(page).toHaveURL('/topics');
  });

  test('About nav link navigates to /about', async ({ page }) => {
    await page.goto('/');
    await page.locator('.nav-links a[href="/about"]').click();
    await expect(page).toHaveURL('/about');
  });

  test('Contact nav link navigates to /contact', async ({ page }) => {
    await page.goto('/');
    await page.locator('.nav-links a[href="/contact"]').click();
    await expect(page).toHaveURL('/contact');
  });
});

test.describe('Static pages load', () => {
  test('About page returns 200 and has content', async ({ page }) => {
    const response = await page.goto('/about');
    expect(response.status()).toBe(200);
    await expect(page.locator('body')).not.toBeEmpty();
  });

  test('Contact page returns 200 and has content', async ({ page }) => {
    const response = await page.goto('/contact');
    expect(response.status()).toBe(200);
    await expect(page.locator('body')).not.toBeEmpty();
  });

  test('Topics page returns 200', async ({ page }) => {
    const response = await page.goto('/topics');
    expect(response.status()).toBe(200);
  });

  test('Home page returns 200', async ({ page }) => {
    const response = await page.goto('/');
    expect(response.status()).toBe(200);
  });
});

test.describe('404 handling', () => {
  test('unknown route returns 404 status', async ({ page }) => {
    const response = await page.goto('/this-page-does-not-exist');
    expect(response.status()).toBe(404);
  });

  test('gamePage back-to-home link works after 404 game', async ({ page }) => {
    await page.goto('/gamePage?slug=does-not-exist');
    await expect(page.locator('#error-state')).toBeVisible();
    await page.locator('#error-state a').click();
    await expect(page).toHaveURL('/');
  });
});
