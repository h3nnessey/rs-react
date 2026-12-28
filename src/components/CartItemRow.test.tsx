import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useShopStore, type Product } from '../store/useShopStore.ts';
import { CartItemRow } from './CartItemRow.tsx';

const product: Product = {
  id: 1,
  title: 'Backpack',
  price: 12.5,
  image: 'backpack.png',
};

function setup(quantity: number) {
  useShopStore.setState({ cart: { 1: quantity } });
  render(<CartItemRow product={product} quantity={quantity} />);
}

beforeEach(() => {
  useShopStore.setState({ products: [], cart: {}, status: 'idle', error: null });
  localStorage.clear();
});

afterEach(() => {
  cleanup();
});

describe('CartItemRow', () => {
  it('shows the product, price, quantity and line subtotal', () => {
    setup(2);

    expect(screen.getByRole('heading', { name: 'Backpack' })).toBeInTheDocument();
    expect(screen.getByText('$12.50')).toBeInTheDocument();
    expect(screen.getByText('$25.00 total')).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Quantity for Backpack' })).toHaveTextContent('2');
  });

  it('increases the quantity', () => {
    setup(2);

    fireEvent.click(screen.getByRole('button', { name: 'Increase quantity of Backpack' }));

    expect(useShopStore.getState().cart).toEqual({ 1: 3 });
  });

  it('decreases the quantity above 1', () => {
    setup(2);

    fireEvent.click(screen.getByRole('button', { name: 'Decrease quantity of Backpack' }));

    expect(useShopStore.getState().cart).toEqual({ 1: 1 });
  });

  it('removes the item when decreasing from 1', () => {
    setup(1);

    fireEvent.click(screen.getByRole('button', { name: 'Decrease quantity of Backpack' }));

    expect(useShopStore.getState().cart).toEqual({});
  });

  it('removes the item via the Remove button', () => {
    setup(1);

    fireEvent.click(screen.getByRole('button', { name: 'Remove Backpack from cart' }));

    expect(useShopStore.getState().cart).toEqual({});
  });
});
