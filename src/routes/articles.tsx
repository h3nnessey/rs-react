// oxlint-disable max-lines-per-function unicorn/prefer-top-level-await unicorn/no-useless-undefined
import { createFileRoute, Link, Outlet, redirect } from '@tanstack/react-router';
import { z } from 'zod';
import { fetchArticles, LIMIT, MAX_PAGE } from '../api';
import { SearchForm } from '../components/SearchForm';
import { Pagination } from '../components/Pagination';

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

  const handleSearch = (query: string) => {
    navigate({
      to: '/articles',
      search: {
        q: query,
        page: 1,
      },
    });
  };

  const handleReset = () => {
    navigate({
      to: '/articles',
      search: {
        page: 1,
      },
    });
  };

  const handlePageChange = (page: number) => {
    navigate({ search: (prev) => ({ ...prev, page }) });
  };

  const page = search.page ?? 1;
  const totalPages = Math.ceil(data.count / LIMIT);
  const lastPage = Math.min(totalPages, MAX_PAGE);

  return (
    <>
      <SearchForm onSearch={handleSearch} onReset={handleReset} />
      <Pagination
        page={page}
        totalPages={totalPages}
        lastPage={lastPage}
        onPageChange={handlePageChange}
      />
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
