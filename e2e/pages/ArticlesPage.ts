import type { Locator, Page } from '@playwright/test';
import { ArticleDetails } from './ArticleDetails';

interface ArticlesPageOptions {
  page?: number;
  q?: string;
}

const escapeRegExp = (value: string) => {
  return value.replaceAll(/[.*+?^${}()|[\]\\]/gu, '\\$&');
};

export class ArticlesPage {
  public readonly searchInput: Locator;
  public readonly searchButton: Locator;
  public readonly resetButton: Locator;
  public readonly cards: Locator;
  public readonly cardTitles: Locator;
  public readonly pageInfo: Locator;
  public readonly previousPage: Locator;
  public readonly nextPage: Locator;
  public readonly pageJumpInput: Locator;
  public readonly pageJumpButton: Locator;
  public readonly emptyMessage: Locator;
  public readonly details: ArticleDetails;

  constructor(private readonly page: Page) {
    const controls = page.locator('.controls');

    this.searchInput = page.locator('.search-input');
    this.searchButton = page.getByRole('button', { name: 'Search', exact: true });
    this.resetButton = page.getByRole('button', { name: 'Reset', exact: true });
    this.cards = page.locator('a.card');
    this.cardTitles = this.cards.locator('.card-title');
    this.pageInfo = page.locator('.page-info');
    this.previousPage = controls.locator(':scope > a.btn, :scope > button.btn').first();
    this.nextPage = controls.locator(':scope > a.btn, :scope > button.btn').nth(1);
    this.pageJumpInput = page.locator('.jump-input');
    this.pageJumpButton = page.getByRole('button', { name: '→ page', exact: true });
    this.emptyMessage = page.getByText('Nothing found', { exact: true });
    this.details = new ArticleDetails(page);
  }

  public async goto(options: ArticlesPageOptions = {}) {
    const params = new URLSearchParams();

    if (options.q !== undefined) {
      params.set('q', options.q);
    }

    if (options.page !== undefined) {
      params.set('page', String(options.page));
    }

    const query = params.toString();
    await this.page.goto(query ? `/articles?${query}` : '/articles');
  }

  public articleLink(title: string) {
    const titlePattern = new RegExp(`^${escapeRegExp(title)}`, 'u');

    return this.cards.filter({
      has: this.page.locator('.card-title', { hasText: titlePattern }),
    });
  }

  public async openArticle(title: string) {
    await this.articleLink(title).click();
    return this.details;
  }

  public async search(query: string) {
    await this.searchInput.fill(query);
    await this.searchButton.click();
  }

  public async submitSearchWithEnter(query: string) {
    await this.searchInput.fill(query);
    await this.searchInput.press('Enter');
  }

  public async resetSearch() {
    await this.resetButton.click();
  }

  public async goToNextPage() {
    await this.nextPage.click();
  }

  public async goToPreviousPage() {
    await this.previousPage.click();
  }

  public async jumpToPage(pageNumber: number) {
    await this.pageJumpInput.fill(String(pageNumber));
    await this.pageJumpButton.click();
  }
}
