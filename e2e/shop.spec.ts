import { expect, test } from '@playwright/test';
import { mockProductsApi } from './fixtures.ts';

test.beforeEach(async ({ page }) => {
  await mockProductsApi(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Backpack' })).toBeVisible();
});

test('adds a product to the cart and updates the summary', async ({ page }) => {
  const summary = page.getByRole('complementary', { name: 'Cart summary' });
  await expect(summary.getByText('0 items', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Add Backpack to cart' }).click();

  await expect(summary.getByText('1 item', { exact: true })).toBeVisible();
  await expect(summary.getByText('Total: $10.00', { exact: true })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Quantity for Backpack' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Add Backpack to cart' })).toHaveCount(0);
});

test('changes the quantity and removes an item on the cart page', async ({ page }) => {
  const summary = page.getByRole('complementary', { name: 'Cart summary' });
  await page.getByRole('button', { name: 'Add Backpack to cart' }).click();
  await page.getByRole('link', { name: 'Cart', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Cart' })).toBeVisible();

  const row = page.getByRole('article').filter({
    has: page.getByRole('heading', { name: 'Backpack' }),
  });
  await expect(row).toContainText('$10.00 total');

  await page.getByRole('button', { name: 'Increase quantity of Backpack' }).click();
  await expect(summary.getByText('2 items', { exact: true })).toBeVisible();
  await expect(summary.getByText('Total: $20.00', { exact: true })).toBeVisible();
  await expect(row).toContainText('$20.00 total');
  await expect(row.getByRole('group', { name: 'Quantity for Backpack' })).toContainText('2');

  await page.getByRole('button', { name: 'Decrease quantity of Backpack' }).click();
  await expect(summary.getByText('1 item', { exact: true })).toBeVisible();
  await expect(row).toContainText('$10.00 total');

  await page.getByRole('button', { name: 'Remove Backpack from cart' }).click();
  await expect(summary.getByText('0 items', { exact: true })).toBeVisible();
  await expect(page.getByText('Your cart is empty.')).toBeVisible();
});

test('keeps the cart across navigation and reload', async ({ page }) => {
  const summary = page.getByRole('complementary', { name: 'Cart summary' });

  await page.getByRole('button', { name: 'Add Backpack to cart' }).click();
  await page.getByRole('button', { name: 'Add Lamp to cart' }).click();
  await expect(summary.getByText('2 items', { exact: true })).toBeVisible();
  await expect(summary.getByText('Total: $12.50', { exact: true })).toBeVisible();

  await page.getByRole('link', { name: 'Cart', exact: true }).click();
  await expect(page).toHaveURL(/\/cart$/u);
  await expect(page.getByRole('heading', { name: 'Backpack' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Lamp' })).toBeVisible();

  await page.getByRole('link', { name: 'Products', exact: true }).click();
  await expect(page).toHaveURL(/\/$/u);
  await expect(summary.getByText('2 items', { exact: true })).toBeVisible();
  await expect(summary.getByText('Total: $12.50', { exact: true })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Backpack' })).toBeVisible();
  await expect(summary.getByText('2 items', { exact: true })).toBeVisible();
  await expect(summary.getByText('Total: $12.50', { exact: true })).toBeVisible();

  await page.getByRole('link', { name: 'Cart', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Backpack' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Lamp' })).toBeVisible();
});

test('toggles the theme and keeps it after reload', async ({ page }) => {
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'light');

  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();

  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();

  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(html).toHaveAttribute('data-theme', 'light');
});
