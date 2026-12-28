import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useShopStore, type Product } from '../store/useShopStore.ts';
import { ProductsPage } from './ProductsPage.tsx';

const products: Product[] = [
  { id: 1, title: 'Backpack', price: 10, image: 'backpack.png' },
  { id: 2, title: 'Lamp', price: 2.5, image: 'lamp.png' },
];

beforeEach(() => {
  useShopStore.setState({ products: [], cart: {}, status: 'idle', error: null });
  localStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('ProductsPage', () => {
  it.each(['idle', 'loading'] as const)('shows loading for the %s status', (status) => {
    useShopStore.setState({ status });
    render(<ProductsPage />);

    expect(screen.getByText('Loading products…')).toBeInTheDocument();
  });

  it('shows the error, retries and renders the loaded products', async () => {
    useShopStore.setState({ status: 'error', error: 'Network down' });
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(JSON.stringify(products), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    render(<ProductsPage />);

    expect(screen.getByRole('alert')).toHaveTextContent('Network down');

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(screen.getByText('Loading products…')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Backpack' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Lamp' })).toBeInTheDocument();
    expect(useShopStore.getState().status).toBe('success');
  });

  it('shows a fallback error message when error text is missing', () => {
    useShopStore.setState({ status: 'error', error: null });
    render(<ProductsPage />);

    expect(screen.getByRole('alert')).toHaveTextContent('Failed to load products');
  });

  it('renders a card for every loaded product', () => {
    useShopStore.setState({ status: 'success', products });
    render(<ProductsPage />);

    expect(screen.getByRole('heading', { name: 'Products' })).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Add Backpack to cart' })).toBeInTheDocument();
  });
});
