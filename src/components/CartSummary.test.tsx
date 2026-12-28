import { cleanup, screen } from '@testing-library/react';
import { act } from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useShopStore, type Product } from '../store/useShopStore.ts';
import { renderWithRouter } from '../test-utils/renderWithRouter.tsx';
import { CartSummary } from './CartSummary.tsx';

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
});

describe('CartSummary', () => {
  it('shows an empty summary with a link to the cart', async () => {
    await renderWithRouter(<CartSummary />);

    expect(screen.getByRole('complementary', { name: 'Cart summary' })).toBeInTheDocument();
    expect(screen.getByText('0 items')).toBeInTheDocument();
    expect(screen.getByText('Total: $0.00')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View cart' })).toBeInTheDocument();
  });

  it('shows the count and total and reacts to cart changes', async () => {
    useShopStore.setState({ products, cart: { 1: 2 } });
    await renderWithRouter(<CartSummary />);

    expect(screen.getByText('2 items')).toBeInTheDocument();
    expect(screen.getByText('Total: $20.00')).toBeInTheDocument();

    act(() => {
      useShopStore.getState().setQuantity(1, 1);
    });

    expect(screen.getByText('1 item')).toBeInTheDocument();
    expect(screen.getByText('Total: $10.00')).toBeInTheDocument();
  });
});
