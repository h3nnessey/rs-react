import type { ReactNode } from 'react';
import { render } from '@testing-library/react';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router';

export async function renderWithRouter(ui: ReactNode, initialPath = '/') {
  const rootRoute = createRootRoute({ component: () => ui });
  const indexRoute = createRoute({ getParentRoute: () => rootRoute, path: '/' });
  const cartRoute = createRoute({ getParentRoute: () => rootRoute, path: '/cart' });
  const router = createRouter({
    routeTree: rootRoute.addChildren([indexRoute, cartRoute]),
    history: createMemoryHistory({ initialEntries: [initialPath] }),
  });

  await router.load();

  return render(<RouterProvider router={router} />);
}
