import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router';
import { render } from '@testing-library/react';
import { routeTree } from '../routeTree.gen';

export function renderApp(initialPath = '/articles?page=1') {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [initialPath] }),
    defaultPreload: false,
    defaultPendingMs: 0,
    defaultPendingMinMs: 0,
    scrollRestoration: false,
    notFoundMode: 'fuzzy',
  });

  render(<RouterProvider router={router} />);

  return router;
}
