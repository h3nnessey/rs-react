import { articlesForPage, getArticleByTitle, TOTAL_PAGES } from './support/articles';
import { expect, test } from './support/fixtures';

test.describe('Article details', () => {
  test('opens an article from page 2 and closes back to the same list', async ({
    articlesPage,
    page,
  }) => {
    const article = getArticleByTitle('Private lunar lander targets ocean of storms');
    const pageTwoTitles = articlesForPage(2).map((item) => item.title);

    await articlesPage.goto({ page: 2 });
    await expect(articlesPage.pageInfo).toHaveText(`2 / ${TOTAL_PAGES}`);
    await expect(articlesPage.details.root).toBeHidden();

    const details = await articlesPage.openArticle(article.title);

    await expect(page).toHaveURL(new RegExp(`/articles/${article.id}\\?page=2$`, 'u'));
    await expect(details.root).toBeVisible();
    await expect(details.heading).toHaveText(article.title);
    await expect(details.summary).toHaveText(article.summary);
    await expect(details.sourceLink).toHaveAttribute('href', article.url);
    await expect(details.sourceLink).toHaveAttribute('target', '_blank');
    await expect(articlesPage.articleLink(article.title)).toHaveAttribute('data-status', 'active');
    await expect(articlesPage.pageInfo).toHaveText(`2 / ${TOTAL_PAGES}`);
    await expect(articlesPage.cardTitles).toHaveText(pageTwoTitles);

    await details.close();

    await expect(page).toHaveURL(/\/articles\?page=2$/u);
    await expect(details.root).toBeHidden();
    await expect(articlesPage.pageInfo).toHaveText(`2 / ${TOTAL_PAGES}`);
    await expect(articlesPage.cardTitles).toHaveText(pageTwoTitles);
  });
});
