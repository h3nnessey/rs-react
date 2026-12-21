import { articlesForPage, TOTAL_PAGES } from './support/articles';
import { expect, test } from './support/fixtures';

test.describe('Article list pagination', () => {
  test('moves forwards and backwards through the article list', async ({ articlesPage, page }) => {
    await articlesPage.goto();

    await expect(articlesPage.pageInfo).toHaveText(`1 / ${TOTAL_PAGES}`);
    await expect(articlesPage.cardTitles).toHaveText(
      articlesForPage(1).map((article) => article.title),
    );
    await expect(articlesPage.previousPage).toBeDisabled();
    await expect(articlesPage.nextPage).toBeEnabled();
    await expect(articlesPage.nextPage).toHaveAttribute('href', '/articles?page=2');

    await articlesPage.goToNextPage();

    await expect(page).toHaveURL(/\/articles\?page=2$/u);
    await expect(articlesPage.pageInfo).toHaveText(`2 / ${TOTAL_PAGES}`);
    await expect(articlesPage.cardTitles).toHaveText(
      articlesForPage(2).map((article) => article.title),
    );
    await expect(articlesPage.previousPage).toBeEnabled();
    await expect(articlesPage.nextPage).toBeEnabled();

    await articlesPage.goToPreviousPage();

    await expect(page).toHaveURL(/\/articles\?page=1$/u);
    await expect(articlesPage.pageInfo).toHaveText(`1 / ${TOTAL_PAGES}`);
    await expect(articlesPage.cardTitles).toHaveText(
      articlesForPage(1).map((article) => article.title),
    );
    await expect(articlesPage.previousPage).toBeDisabled();
    await expect(articlesPage.nextPage).toBeEnabled();
  });

  test('jumps directly to the last page', async ({ articlesPage, page }) => {
    await articlesPage.goto();
    await expect(articlesPage.pageInfo).toHaveText(`1 / ${TOTAL_PAGES}`);

    await articlesPage.jumpToPage(TOTAL_PAGES);

    await expect(page).toHaveURL(new RegExp(`/articles\\?page=${TOTAL_PAGES}$`, 'u'));
    await expect(articlesPage.pageInfo).toHaveText(`${TOTAL_PAGES} / ${TOTAL_PAGES}`);
    await expect(articlesPage.cardTitles).toHaveText(
      articlesForPage(TOTAL_PAGES).map((article) => article.title),
    );
    await expect(articlesPage.previousPage).toBeEnabled();
    await expect(articlesPage.nextPage).toBeDisabled();
    await expect(articlesPage.pageJumpButton).toBeEnabled();
  });
});
