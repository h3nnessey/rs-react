import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { routeTree } from './router.tsx';
import { useShopStore, type Product } from './store/useShopStore.ts';
import { ThemeProvider } from './theme/ThemeContext.tsx';

const products: Product[] = [
  { id: 1, title: 'Backpack', price: 10, image: 'backpack.png' },
  { id: 2, title: 'Lamp', price: 2.5, image: 'lamp.png' },
];

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  useShopStore.setState({ products: [], cart: {}, status: 'idle', error: null });
  fetchMock.mockReset();
  fetchMock.mockResolvedValue(new Response(JSON.stringify(products), { status: 200 }));
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function renderApp(path = '/') {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  await router.load();
  render(
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );
  return router;
}

describe('app routes', () => {
  it('loads products on the home route and renders the catalogue', async () => {
    await renderApp('/');

    expect(await screen.findByRole('heading', { name: 'Products' })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Backpack' })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith('https://fakestoreapi.com/products');
  });

  it('keeps the cart summary across navigation and changes quantity on the cart page', async () => {
    await renderApp('/');

    fireEvent.click(await screen.findByRole('button', { name: 'Add Backpack to cart' }));
    expect(screen.getByText('1 item')).toBeInTheDocument();
    expect(screen.getByText('Total: $10.00')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: 'Cart' }));

    expect(await screen.findByRole('heading', { name: 'Cart' })).toBeInTheDocument();
    expect(screen.getByText('1 item')).toBeInTheDocument();
    expect(screen.getByText('Total: $10.00')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Increase quantity of Backpack' }));

    expect(screen.getByText('2 items')).toBeInTheDocument();
    expect(screen.getByText('Total: $20.00')).toBeInTheDocument();
    expect(useShopStore.getState().cart).toEqual({ 1: 2 });
  });

  it('toggles the theme from the header and updates the html attribute', async () => {
    await renderApp('/');
    await screen.findByRole('heading', { name: 'Backpack' });

    fireEvent.click(screen.getByRole('button', { name: 'Switch to dark theme' }));

    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem('h3nnessey-theme')).toBe('dark');
    expect(screen.getByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument();
  });
});
