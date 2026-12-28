import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useShopStore, type Product } from '../store/useShopStore.ts';
import { ProductCard } from './ProductCard.tsx';

const product: Product = {
  id: 1,
  title: 'Backpack',
  price: 12.5,
  image: 'backpack.png',
};

beforeEach(() => {
  useShopStore.setState({ products: [], cart: {}, status: 'idle', error: null });
  localStorage.clear();
});

afterEach(() => {
  cleanup();
});

describe('ProductCard', () => {
  it('renders the product data', () => {
    render(<ProductCard product={product} />);

    expect(screen.getByRole('heading', { name: 'Backpack' })).toBeInTheDocument();
    expect(screen.getByAltText('Backpack')).toHaveAttribute('src', 'backpack.png');
    expect(screen.getByText('$12.50')).toBeInTheDocument();
  });

  it('adds the product to the cart on click', () => {
    render(<ProductCard product={product} />);

    fireEvent.click(screen.getByRole('button', { name: 'Add Backpack to cart' }));

    expect(useShopStore.getState().cart).toEqual({ 1: 1 });
  });

  it('shows quantity controls while the product is in the cart', () => {
    render(<ProductCard product={product} />);

    fireEvent.click(screen.getByRole('button', { name: 'Add Backpack to cart' }));

    expect(screen.queryByRole('button', { name: 'Add Backpack to cart' })).not.toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Quantity for Backpack' })).toHaveTextContent('1');

    fireEvent.click(screen.getByRole('button', { name: 'Increase quantity of Backpack' }));
    expect(useShopStore.getState().cart).toEqual({ 1: 2 });
    expect(screen.getByRole('group', { name: 'Quantity for Backpack' })).toHaveTextContent('2');

    fireEvent.click(screen.getByRole('button', { name: 'Decrease quantity of Backpack' }));
    fireEvent.click(screen.getByRole('button', { name: 'Decrease quantity of Backpack' }));

    expect(useShopStore.getState().cart).toEqual({});
    expect(screen.getByRole('button', { name: 'Add Backpack to cart' })).toBeInTheDocument();
  });
});
