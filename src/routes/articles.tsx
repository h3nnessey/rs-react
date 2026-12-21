// oxlint-disable max-lines-per-function unicorn/prefer-top-level-await unicorn/no-useless-undefined
import { createFileRoute, Outlet, useMatch } from '@tanstack/react-router';
import { z } from 'zod';
import { MAX_PAGE } from '../api';
import { Pagination } from '../components/Pagination';
import { SearchForm } from '../components/SearchForm';

const articlesSearchSchema = z.object({
  q: z.string().trim().min(1).max(200).optional().catch(undefined),
  page: z.number().int().min(1).max(MAX_PAGE).catch(1),
});

export const Route = createFileRoute('/articles')({
  validateSearch: articlesSearchSchema,
  component: ArticlesLayout,
});

function ArticlesLayout() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  const isLoading = useMatch({
    from: '/articles/_wrap',
    select: (match) => match.status === 'pending' || Boolean(match.isFetching),
  });

  const articlesData = useMatch({
    from: '/articles/_wrap',
    select: (match) => match.loaderData,
  });

  const totalPages = articlesData?.totalPages ?? 0;
  const lastPage = articlesData?.lastPage ?? 0;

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

  const handlePageChange = (nextPage: number) => {
    if (isLoading) return;

    navigate({
      to: '/articles',
      search: (prev) => ({ ...prev, page: nextPage }),
    });
  };

  return (
    <>
      <SearchForm
        key={`search:${search.q ?? ''}:${search.page ?? 1}`}
        onSearch={handleSearch}
        onReset={handleReset}
        initialValue={search.q}
        isLoading={isLoading}
      />

      <Pagination
        page={search.page ?? 1}
        totalPages={totalPages}
        lastPage={lastPage}
        onPageChange={handlePageChange}
        isLoading={isLoading}
        key={`${search.q ?? ''}:${search.page ?? 1}`}
      />

      <Outlet />
    </>
  );
}
