// oxlint-disable max-lines-per-function unicorn/prefer-top-level-await unicorn/no-useless-undefined
import { createFileRoute, Link, Outlet, redirect } from '@tanstack/react-router';
import { z } from 'zod';
import { fetchArticles, LIMIT, MAX_PAGE } from '../api';
import { useState, type SubmitEventHandler } from 'react';

const articlesSearchSchema = z.object({
  q: z.string().trim().min(1).max(200).optional().catch(undefined),
  page: z.number().int().min(1).max(MAX_PAGE).catch(1),
});

export const Route = createFileRoute('/articles')({
  validateSearch: articlesSearchSchema,
  loaderDeps: ({ search: { page, q } }) => ({
    page: page ?? 1,
    q,
  }),
  loader: async ({ deps, abortController }) => {
    const data = await fetchArticles({
      page: deps.page,
      q: deps.q,
      signal: abortController.signal,
    });

    const totalPages = Math.ceil(data.count / LIMIT);
    const lastPage = Math.min(totalPages, MAX_PAGE);
    const safeLastPage = Math.max(1, lastPage);

    if (deps.page > safeLastPage) {
      throw redirect({
        to: '/articles',
        search: {
          q: deps.q,
          page: Math.max(safeLastPage, 1),
        },
        replace: true,
      });
    }

    return data;
  },
  component: ArticlesLayout,
});

function ArticlesLayout() {
  const data = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [query, setQuery] = useState<string>('');

  const handleSubmit: SubmitEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    const value = query.trim();

    if (value) {
      navigate({
        to: '/articles',
        search: {
          q: value,
          page: 1,
        },
      });
    }
  };

  const handleReset = () => {
    setQuery('');
    navigate({
      to: '/articles',
      search: {
        page: 1,
      },
    });
  };

  return (
    <>
      <form onSubmit={handleSubmit}>
        <input type="text" value={query} onChange={(event) => setQuery(event.target.value)} />
        <button type="submit">Search</button>
        <button type="button" onClick={handleReset}>
          Reset
        </button>
      </form>
      <section>
        {data.results.length === 0 ? (
          <p>Nothing found</p>
        ) : (
          <ul>
            {data.results.map((article) => (
              <li key={article.id}>
                <Link
                  to="/articles/$articleId"
                  params={{ articleId: article.id }}
                  search={{ q: search.q, page: search.page }}
                >
                  {article.image_url && (
                    <img src={article.image_url} alt="" width={150} height={90} loading="lazy" />
                  )}
                  <span>
                    <span>{article.title}</span>
                    <span>
                      {article.news_site} · {new Date(article.published_at).toLocaleString()}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Outlet />
    </>
  );
}
