import { createRootRoute, createRoute, createRouter } from '@tanstack/react-router';
import { RootLayout } from './components/RootLayout.tsx';
import { CartPage } from './pages/CartPage.tsx';
import { ProductsPage } from './pages/ProductsPage.tsx';

const rootRoute = createRootRoute({
  component: RootLayout,
});

const productsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: ProductsPage,
});

const cartRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/cart',
  component: CartPage,
});

export const routeTree = rootRoute.addChildren([productsRoute, cartRoute]);

export const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
