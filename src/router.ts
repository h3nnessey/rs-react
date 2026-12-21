import { createRouter } from '@tanstack/react-router';
import { routeTree } from './routeTree.gen';

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  defaultPreloadDelay: 50,
  defaultPreloadStaleTime: 30_000,
  defaultPendingMs: 150,
  defaultPendingMinMs: 300,
  defaultStructuralSharing: true,
  scrollRestoration: true,
  notFoundMode: 'fuzzy',
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
