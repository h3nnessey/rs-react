export const API_URL = 'https://api.spaceflightnewsapi.net/v4/articles/';
export const LIMIT = 10;
export const MAX_OFFSET = 10_000;
export const MAX_PAGE = Math.floor(MAX_OFFSET / LIMIT) + 1;

export type Article = {
  id: number;
  title: string;
  url: string;
  image_url: string;
  news_site: string;
  published_at: string;
};

export type ArticleDetails = Article & {
  summary: string;
};

export type Page = {
  count: number;
  next: string | null;
  previous: string | null;
  results: Article[];
};
export type ArticlesResponse = Pick<Page, 'results'> & {
  totalPages: number;
  lastPage: number;
  safeLastPage: number;
};

export type ArticlesRequest = {
  page?: number;
  q?: string;
  signal?: AbortSignal;
};

export async function fetchArticles({
  page = 1,
  q,
  signal,
}: ArticlesRequest = {}): Promise<ArticlesResponse> {
  const params = new URLSearchParams({
    limit: String(LIMIT),
    offset: String((page - 1) * LIMIT),
  });

  const query = q?.trim();

  if (query) params.set('search', query);

  const response = await fetch(`${API_URL}?${params.toString()}`, { signal });

  const body: unknown = await response.json();

  if (!response.ok) {
    throw new Error((body as { detail?: string }).detail ?? JSON.stringify(body));
  }

  const data = body as Page;

  const totalPages = Math.ceil(data.count / LIMIT);
  const lastPage = Math.min(totalPages, MAX_PAGE);
  const safeLastPage = Math.max(1, lastPage);

  return {
    results: data.results,
    totalPages,
    lastPage,
    safeLastPage,
  };
}

export async function fetchArticleDetails(
  id: number,
  signal?: AbortSignal,
): Promise<ArticleDetails | null> {
  const response = await fetch(`${API_URL}${id}`, { signal });

  const body: unknown = await response.json();

  if (response.status === 404) return null;

  if (!response.ok) {
    throw new Error((body as { detail?: string }).detail ?? JSON.stringify(body));
  }

  return body as ArticleDetails;
}
