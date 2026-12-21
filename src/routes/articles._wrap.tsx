import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { ArticleList } from '../components/ArticleList';
import { fetchArticles } from '../api';

export const Route = createFileRoute('/articles/_wrap')({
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

    if (deps.page > data.safeLastPage) {
      throw redirect({
        to: '/articles',
        search: {
          q: deps.q,
          page: Math.max(data.safeLastPage, 1),
        },
        replace: true,
      });
    }

    return data;
  },
  component: RouteComponent,
  pendingComponent: () => <div>Loading articles...</div>,
});

function RouteComponent() {
  const data = Route.useLoaderData();

  return (
    <div className="layout">
      <ArticleList articles={data.results} />
      <Outlet />
    </div>
  );
}
