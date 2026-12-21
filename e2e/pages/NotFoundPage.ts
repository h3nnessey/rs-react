import type { Locator, Page } from '@playwright/test';

export class NotFoundPage {
  public readonly heading: Locator;
  public readonly message: Locator;
  public readonly articlesLink: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Not found', exact: true });
    this.message = page.getByText(
      'The page you requested does not exist, or the article may have been removed.',
      { exact: true },
    );
    this.articlesLink = page.getByRole('link', { name: 'Articles', exact: true });
  }

  public async goto(path: string) {
    await this.page.goto(path);
  }
}
