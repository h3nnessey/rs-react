import { articlesForPage, articlesMatching, TOTAL_PAGES } from './support/articles';
import { expect, test } from './support/fixtures';

const searchTerm = 'lunar';
const matchingTitles = articlesMatching(searchTerm).map((article) => article.title);

test.describe('Article search', () => {
  test('searches from page 2 and resets the list to page 1', async ({ articlesPage, page }) => {
    await articlesPage.goto({ page: 2 });
    await expect(articlesPage.pageInfo).toHaveText(`2 / ${TOTAL_PAGES}`);

    await articlesPage.search(searchTerm);

    await expect(page).toHaveURL(new RegExp(`/articles\\?q=${searchTerm}&page=1$`, 'u'));
    await expect(articlesPage.searchInput).toHaveValue(searchTerm);
    await expect(articlesPage.cardTitles).toHaveText(matchingTitles);
    await expect(articlesPage.pageInfo).toHaveText('1 / 1');
    await expect(articlesPage.previousPage).toBeDisabled();
    await expect(articlesPage.nextPage).toBeDisabled();
  });

  test('clears the query and restores the full first page with Reset', async ({
    articlesPage,
    page,
  }) => {
    await articlesPage.goto({ page: 1, q: searchTerm });
    await expect(articlesPage.searchInput).toHaveValue(searchTerm);
    await expect(articlesPage.cardTitles).toHaveText(matchingTitles);

    await articlesPage.resetSearch();

    await expect(page).toHaveURL(/\/articles\?page=1$/u);
    await expect(articlesPage.searchInput).toHaveValue('');
    await expect(articlesPage.pageInfo).toHaveText(`1 / ${TOTAL_PAGES}`);
    await expect(articlesPage.cardTitles).toHaveText(
      articlesForPage(1).map((article) => article.title),
    );
    await expect(articlesPage.nextPage).toBeEnabled();
  });

  test('submits with Enter and explains when no articles match', async ({ articlesPage, page }) => {
    await articlesPage.goto({ page: 2 });
    await expect(articlesPage.pageInfo).toHaveText(`2 / ${TOTAL_PAGES}`);

    await articlesPage.submitSearchWithEnter('  quasar  ');

    await expect(page).toHaveURL(/\/articles\?q=quasar&page=1$/u);
    await expect(articlesPage.searchInput).toHaveValue('quasar');
    await expect(articlesPage.cards).toHaveCount(0);
    await expect(articlesPage.emptyMessage).toBeVisible();
    await expect(articlesPage.previousPage).toBeDisabled();
    await expect(articlesPage.nextPage).toBeDisabled();
  });
});
