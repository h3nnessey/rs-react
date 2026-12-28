import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useShopStore, type Product } from '../store/useShopStore.ts';
import { renderWithRouter } from '../test-utils/renderWithRouter.tsx';
import { CartPage } from './CartPage.tsx';

const products: Product[] = [
  { id: 1, title: 'Backpack', price: 10, image: 'backpack.png' },
  { id: 2, title: 'Lamp', price: 2.5, image: 'lamp.png' },
  { id: 3, title: 'Mug', price: 5, image: 'mug.png' },
];

beforeEach(() => {
  useShopStore.setState({ products: [], cart: {}, status: 'idle', error: null });
  localStorage.clear();
});

afterEach(() => {
  cleanup();
});

describe('CartPage', () => {
  it.each(['idle', 'loading'] as const)('shows loading for the %s status', async (status) => {
    useShopStore.setState({ status });
    await renderWithRouter(<CartPage />, '/cart');

    expect(screen.getByText('Loading products…')).toBeInTheDocument();
  });

  it('shows the error and a link back to products', async () => {
    useShopStore.setState({ status: 'error', error: 'Network down' });
    await renderWithRouter(<CartPage />, '/cart');

    expect(screen.getByRole('alert')).toHaveTextContent('Network down');
    expect(screen.getByRole('link', { name: 'Back to products' })).toBeInTheDocument();
  });

  it('shows a fallback error message when error text is missing', async () => {
    useShopStore.setState({ status: 'error', error: null });
    await renderWithRouter(<CartPage />, '/cart');

    expect(screen.getByRole('alert')).toHaveTextContent('Failed to load products');
  });

  it('shows the empty state with a link to the catalogue', async () => {
    useShopStore.setState({ status: 'success', products });
    await renderWithRouter(<CartPage />, '/cart');

    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Continue shopping' })).toBeInTheDocument();
  });

  it('renders only cart items and lets the user increase a quantity', async () => {
    useShopStore.setState({ status: 'success', products, cart: { 1: 2, 3: 1 } });
    await renderWithRouter(<CartPage />, '/cart');

    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.queryByRole('heading', { name: 'Lamp' })).not.toBeInTheDocument();
    expect(screen.getByText('$20.00 total')).toBeInTheDocument();
    expect(screen.getByText('$5.00 total')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Increase quantity of Backpack' }));

    expect(useShopStore.getState().cart).toEqual({ 1: 3, 3: 1 });
    expect(screen.getByText('$30.00 total')).toBeInTheDocument();
  });
});
