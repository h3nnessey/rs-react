import type { Locator, Page } from '@playwright/test';

export class ArticleDetails {
  public readonly root: Locator;
  public readonly closeButton: Locator;
  public readonly heading: Locator;
  public readonly summary: Locator;
  public readonly sourceLink: Locator;
  public readonly image: Locator;

  constructor(page: Page) {
    this.root = page.locator('aside.sidebar');
    this.closeButton = this.root.getByRole('button', { name: 'Close', exact: true });
    this.heading = this.root.getByRole('heading');
    this.summary = this.root.locator('.detail-summary');
    this.sourceLink = this.root.getByRole('link', { name: 'Open source ↗', exact: true });
    this.image = this.root.locator('.detail-image');
  }

  public async close() {
    await this.closeButton.click();
  }
}
