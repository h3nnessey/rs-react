import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const STORAGE_KEY = 'h3nnessey-cart';

interface StoredShape {
  state: { cart: Record<string, number> };
  version: number;
}

beforeEach(() => {
  localStorage.clear();
  vi.resetModules();
});

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('cart persistence', () => {
  it('writes only the cart to localStorage under the chosen key', async () => {
    const { useShopStore } = await import('./useShopStore.ts');
    useShopStore.setState({
      products: [{ id: 1, title: 'Backpack', price: 10, image: 'backpack.png' }],
      status: 'success',
    });
    useShopStore.getState().addToCart(7);
    useShopStore.getState().setQuantity(7, 3);

    const raw = localStorage.getItem(STORAGE_KEY);
    expect(raw).not.toBeNull();
    const stored = JSON.parse(raw ?? '{}') as StoredShape;

    expect(stored.state).toEqual({ cart: { 7: 3 } });
    expect(Object.keys(stored.state)).toEqual(['cart']);
    expect(stored.version).toBe(0);
  });

  it('restores the saved cart in a fresh store and keeps other fields initial', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ state: { cart: { 5: 2 } }, version: 0 }));

    const { useShopStore } = await import('./useShopStore.ts');

    expect(useShopStore.getState().cart).toEqual({ 5: 2 });
    expect(useShopStore.getState().products).toEqual([]);
    expect(useShopStore.getState().status).toBe('idle');
    expect(useShopStore.getState().error).toBeNull();

    useShopStore.getState().addToCart(9);
    expect(useShopStore.getState().cart).toEqual({ 5: 2, 9: 1 });
  });

  it('starts with an empty cart when storage is empty', async () => {
    const { useShopStore } = await import('./useShopStore.ts');
    expect(useShopStore.getState().cart).toEqual({});
  });
});
