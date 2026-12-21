import { createFileRoute, notFound } from '@tanstack/react-router';
import { fetchArticleDetails } from '../api';
import { ArticleDetails } from '../components/ArticleDetails';

export const Route = createFileRoute('/articles/_wrap/$articleId')({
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
  pendingComponent: () => <div>Loading details...</div>,
});

function RouteComponent() {
  const data = Route.useLoaderData();
  const navigate = Route.useNavigate();

  const handleClose = () => {
    navigate({
      to: '/articles',
      search: (prev) => ({ ...prev }),
      replace: true,
    });
  };

  return <ArticleDetails article={data} onClose={handleClose} key={data.id} />;
}
