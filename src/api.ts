// oxlint-disable unicorn/prefer-top-level-await unicorn/no-useless-undefined
import { z } from 'zod';

export const API_URL = 'https://api.spaceflightnewsapi.net/v4/articles/';
export const LIMIT = 10;
export const MAX_OFFSET = 10_000;
export const MAX_PAGE = Math.floor(MAX_OFFSET / LIMIT) + 1;

const articleSchema = z.object({
  id: z.number().int().positive(),
  title: z.string(),
  url: z.string(),
  image_url: z.string(),
  news_site: z.string(),
  published_at: z.string(),
});

const articleDetailsSchema = articleSchema.extend({
  summary: z.string(),
});

export const articlesSearchSchema = z.object({
  q: z.string().trim().min(1).max(200).optional().catch(undefined),
  page: z.number().int().min(1).max(MAX_PAGE).catch(1),
});

const pageSchema = z.object({
  count: z.number().int().nonnegative(),
  next: z.string().nullable(),
  previous: z.string().nullable(),
  results: z.array(articleSchema),
});

const errorResponseSchema = z.object({
  detail: z.string(),
});

export type Article = z.infer<typeof articleSchema>;
export type ArticleDetails = z.infer<typeof articleDetailsSchema>;
export type Page = z.infer<typeof pageSchema>;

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

const getErrorMessage = (body: unknown) => {
  const errorResponse = errorResponseSchema.safeParse(body);

  if (errorResponse.success) return errorResponse.data.detail;

  return JSON.stringify(body) ?? String(body);
};

export const fetchArticles = async ({ page = 1, q, signal }: ArticlesRequest = {}) => {
  const params = new URLSearchParams({
    limit: String(LIMIT),
    offset: String((page - 1) * LIMIT),
  });

  const query = q?.trim();

  if (query) params.set('search', query);

  const response = await fetch(`${API_URL}?${params.toString()}`, { signal });

  const body: unknown = await response.json();

  if (!response.ok) {
    throw new Error(getErrorMessage(body));
  }

  const data = pageSchema.parse(body);

  const totalPages = Math.ceil(data.count / LIMIT);
  const lastPage = Math.min(totalPages, MAX_PAGE);
  const safeLastPage = Math.max(1, lastPage);

  return {
    results: data.results,
    totalPages,
    lastPage,
    safeLastPage,
  };
};

export const fetchArticleDetails = async (id: number, signal?: AbortSignal) => {
  const response = await fetch(`${API_URL}${id}`, { signal });

  const body: unknown = await response.json();

  if (response.status === 404) return null;

  if (!response.ok) {
    throw new Error(getErrorMessage(body));
  }

  return articleDetailsSchema.parse(body);
};
