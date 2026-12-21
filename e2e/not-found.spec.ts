import { expect, test } from './support/fixtures';

test.describe('Not-found handling', () => {
  test('shows the not-found view when an article does not exist', async ({
    notFoundPage,
    page,
  }) => {
    await notFoundPage.goto('/articles/99999?page=2');

    await expect(page).toHaveURL(/\/articles\/99999\?page=2$/u);
    await expect(notFoundPage.heading).toBeVisible();
    await expect(notFoundPage.message).toBeVisible();
    await expect(page.locator('aside.sidebar')).toHaveCount(0);
  });

  test('shows the not-found view for an unknown path', async ({ notFoundPage, page }) => {
    await notFoundPage.goto('/this/page/does-not-exist');

    await expect(page).toHaveURL(/\/this\/page\/does-not-exist$/u);
    await expect(notFoundPage.heading).toBeVisible();
    await expect(notFoundPage.message).toBeVisible();
    await expect(page.locator('aside.sidebar')).toHaveCount(0);
  });
});
