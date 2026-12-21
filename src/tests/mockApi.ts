import { vi } from 'vitest';
import type { ArticleDetails } from '../api';

export const makeArticle = (id: number) => {
  return {
    id,
    title: `Mission ${id}`,
    summary: `Summary for mission ${id}.`,
    news_site: 'Test News',
    url: `https://example.com/news/${id}`,
    image_url: `https://example.com/images/${id}.jpg`,
    published_at: '2026-01-01T00:00:00.000Z',
  };
};

export const makeArticles = (count: number) => {
  return Array.from({ length: count }, (_, index) => makeArticle(index + 1));
};

const jsonResponse = (body: unknown, status = 200) => {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => body,
  };
};

export function mockApi(articles: ArticleDetails[]) {
  const fetchMock = vi.fn((input: string) => {
    const url = new URL(input);
    const detailMatch = url.pathname.match(/\/v4\/articles\/(\d+)\/?$/u);

    if (detailMatch) {
      const id = Number(detailMatch[1]);
      const article = articles.find((item) => item.id === id);

      if (!article) {
        return jsonResponse({ detail: 'Not found.' }, 404);
      }

      return jsonResponse(article);
    }

    const offset = Number(url.searchParams.get('offset') ?? 0);
    const limit = Number(url.searchParams.get('limit') ?? 10);
    const query = url.searchParams.get('search')?.trim().toLowerCase();
    const matches = query
      ? articles.filter((article) =>
          `${article.title} ${article.summary}`.toLowerCase().includes(query),
        )
      : articles;

    return jsonResponse({
      count: matches.length,
      next: null,
      previous: null,
      results: matches.slice(offset, offset + limit),
    });
  });

  vi.stubGlobal('fetch', fetchMock);

  return fetchMock;
}
