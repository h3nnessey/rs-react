import { expect, test as base } from '@playwright/test';
import { ArticlesPage } from '../pages/ArticlesPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { installApiMock } from './api-mock';

interface Fixtures {
  apiMock: void;
  articlesPage: ArticlesPage;
  notFoundPage: NotFoundPage;
}

export const test = base.extend<Fixtures>({
  apiMock: [
    async ({ page }, provide) => {
      await installApiMock(page);
      await provide();
    },
    { auto: true },
  ],
  articlesPage: async ({ page }, provide) => {
    await provide(new ArticlesPage(page));
  },
  notFoundPage: async ({ page }, provide) => {
    await provide(new NotFoundPage(page));
  },
});

export { expect };
