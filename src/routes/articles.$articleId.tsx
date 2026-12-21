import { createFileRoute, notFound } from '@tanstack/react-router';
import { fetchArticleDetails } from '../api';

export const Route = createFileRoute('/articles/$articleId')({
  params: {
    parse: ({ articleId }) => ({ articleId: Number(articleId) }),
  },
  loader: async ({ params, abortController }) => {
    if (!Number.isSafeInteger(params.articleId) || params.articleId <= 0) {
      throw notFound();
    }

    const article = await fetchArticleDetails(params.articleId, abortController.signal);

    if (!article) throw notFound();

    return article;
  },
  component: RouteComponent,
});

function RouteComponent() {
  const data = Route.useLoaderData();

  return (
    <aside>
      <h2>Article Details</h2>
      <p>{data.title}</p>
    </aside>
  );
}
