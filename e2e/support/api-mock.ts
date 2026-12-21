import type { Page, Route } from '@playwright/test';
import { articles, articlesMatching, PAGE_SIZE } from './articles';

const API_ROUTE = 'https://api.spaceflightnewsapi.net/**';
const IMAGE_ROUTE = 'https://images.example.test/**';

const ARTICLE_IMAGE = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="180" viewBox="0 0 300 180">
    <rect width="300" height="180" fill="#0b1026"/>
  </svg>
  `;

const fulfillJson = async (route: Route, status: number, payload: unknown) => {
  await route.fulfill({
    status,
    contentType: 'application/json',
    body: JSON.stringify(payload),
  });
};

const pageLink = (requestUrl: URL, offset: number, limit: number, search: string | null) => {
  const url = new URL(requestUrl.origin + requestUrl.pathname);
  url.searchParams.set('limit', String(limit));
  url.searchParams.set('offset', String(offset));

  if (search) {
    url.searchParams.set('search', search);
  }

  return url.toString();
};

const handleApiRequest = async (route: Route) => {
  const request = route.request();

  if (request.method() !== 'GET') {
    await fulfillJson(route, 405, { detail: 'Method not allowed.' });
    return;
  }

  const url = new URL(request.url());
  const detailMatch = url.pathname.match(/^\/v4\/articles\/(\d+)\/?$/u);

  if (detailMatch) {
    const id = Number(detailMatch[1]);
    const article = articles.find((candidate) => candidate.id === id);

    if (!article) {
      await fulfillJson(route, 404, { detail: 'Not found.' });
      return;
    }

    await fulfillJson(route, 200, article);
    return;
  }

  if (!/^\/v4\/articles\/?$/u.test(url.pathname)) {
    await fulfillJson(route, 404, { detail: 'Not found.' });
    return;
  }

  const limit = Number(url.searchParams.get('limit') ?? PAGE_SIZE);
  const offset = Number(url.searchParams.get('offset') ?? 0);
  const search = url.searchParams.get('search')?.trim() || null;
  const matching = search ? articlesMatching(search) : articles;
  const results = matching.slice(offset, offset + limit);
  const nextOffset = offset + limit;
  const previousOffset = offset - limit;

  await fulfillJson(route, 200, {
    count: matching.length,
    next: nextOffset < matching.length ? pageLink(url, nextOffset, limit, search) : null,
    previous: previousOffset >= 0 ? pageLink(url, previousOffset, limit, search) : null,
    results,
  });
};

export const installApiMock = async (page: Page) => {
  await page.route(API_ROUTE, handleApiRequest);
  await page.route(IMAGE_ROUTE, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'image/svg+xml',
      body: ARTICLE_IMAGE,
    });
  });
};
