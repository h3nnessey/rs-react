import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { selectCartCount, selectCartTotal, useShopStore, type Product } from './useShopStore.ts';

const products: Product[] = [
  { id: 1, title: 'Backpack', price: 10, image: 'backpack.png' },
  { id: 2, title: 'Lamp', price: 2.5, image: 'lamp.png' },
];

const okResponse = (data: unknown) => new Response(JSON.stringify(data), { status: 200 });

function deferredResponse() {
  let resolve!: (response: Response) => void;
  const promise = new Promise<Response>((res) => {
    resolve = res;
  });
  return { promise, resolve };
}

beforeEach(() => {
  useShopStore.setState({
    products: [],
    cart: {},
    status: 'idle',
    error: null,
  });
  localStorage.clear();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('adding items', () => {
  it('adds an item with quantity 1', () => {
    useShopStore.getState().addToCart(1);
    expect(useShopStore.getState().cart).toEqual({ 1: 1 });
  });

  it('sets an existing item back to 1 and keeps other lines', () => {
    const { addToCart, setQuantity } = useShopStore.getState();
    addToCart(1);
    setQuantity(1, 3);
    addToCart(2);
    addToCart(1);
    expect(useShopStore.getState().cart).toEqual({ 1: 1, 2: 1 });
  });

  it('creates a new cart object and leaves the old one untouched', () => {
    const before = useShopStore.getState().cart;
    useShopStore.getState().addToCart(1);
    expect(useShopStore.getState().cart).not.toBe(before);
    expect(before).toEqual({});
  });
});

describe('setQuantity', () => {
  it('sets a positive quantity for a new or an existing item', () => {
    const { addToCart, setQuantity } = useShopStore.getState();
    addToCart(1);
    setQuantity(1, 4);
    setQuantity(2, 3);
    expect(useShopStore.getState().cart).toEqual({ 1: 4, 2: 3 });
  });

  it('removes an item when the quantity is set to 0', () => {
    useShopStore.setState({ cart: { 1: 2, 2: 1 } });
    useShopStore.getState().setQuantity(1, 0);
    expect(useShopStore.getState().cart).toEqual({ 2: 1 });
  });

  it.each([-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])(
    'rejects an invalid quantity: %s',
    (quantity) => {
      useShopStore.setState({ cart: { 1: 2 } });
      const state = useShopStore.getState();
      state.setQuantity(1, quantity);
      expect(useShopStore.getState()).toBe(state);
    },
  );
});

describe('removeFromCart', () => {
  it('removes only the requested item and is a no-op for a missing id', () => {
    useShopStore.setState({ cart: { 1: 2, 2: 1 } });
    const { removeFromCart } = useShopStore.getState();
    removeFromCart(1);
    expect(useShopStore.getState().cart).toEqual({ 2: 1 });
    const cart = useShopStore.getState().cart;
    removeFromCart(999);
    expect(useShopStore.getState().cart).toBe(cart);
  });
});

describe('selectors', () => {
  it('counts the sum of all quantities', () => {
    useShopStore.setState({ cart: { 1: 2, 2: 3 } });
    expect(selectCartCount(useShopStore.getState())).toBe(5);
    useShopStore.setState({ cart: {} });
    expect(selectCartCount(useShopStore.getState())).toBe(0);
  });

  it('sums price times quantity for products in the cart', () => {
    useShopStore.setState({ products, cart: { 1: 2, 2: 3 } });
    expect(selectCartTotal(useShopStore.getState())).toBe(27.5);
  });

  it('ignores cart ids without a matching product and is 0 while products are empty', () => {
    useShopStore.setState({ products: [], cart: { 1: 2, 99: 5 } });
    expect(selectCartTotal(useShopStore.getState())).toBe(0);
    useShopStore.setState({ products });
    expect(selectCartTotal(useShopStore.getState())).toBe(20);
  });
});

describe('fetchProducts on success', () => {
  it('loads products and moves from loading to success', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(okResponse(products));
    vi.stubGlobal('fetch', fetchMock);

    const promise = useShopStore.getState().fetchProducts();

    expect(useShopStore.getState().status).toBe('loading');
    expect(useShopStore.getState().error).toBeNull();

    await promise;

    expect(fetchMock).toHaveBeenCalledWith('https://fakestoreapi.com/products');
    expect(useShopStore.getState().status).toBe('success');
    expect(useShopStore.getState().products).toEqual(products);
  });

  it('clears the previous error when a retry starts', async () => {
    useShopStore.setState({ status: 'error', error: 'Old error' });
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(okResponse(products)));

    const promise = useShopStore.getState().fetchProducts();

    expect(useShopStore.getState().status).toBe('loading');
    expect(useShopStore.getState().error).toBeNull();
    await promise;
    expect(useShopStore.getState().status).toBe('success');
  });
});

describe('fetchProducts failures', () => {
  it('reports a non-ok response as an error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockResolvedValue(new Response('server error', { status: 500 })),
    );

    await useShopStore.getState().fetchProducts();

    expect(useShopStore.getState().status).toBe('error');
    expect(useShopStore.getState().error).toBe('Failed to load products: 500');
  });

  it('stores the message when fetch rejects with an Error', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockRejectedValue(new Error('Network down')));

    await useShopStore.getState().fetchProducts();

    expect(useShopStore.getState().status).toBe('error');
    expect(useShopStore.getState().error).toBe('Network down');
  });

  it('stores a fallback message for non-Error rejections', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockRejectedValue('nope'));

    await useShopStore.getState().fetchProducts();

    expect(useShopStore.getState().status).toBe('error');
    expect(useShopStore.getState().error).toBe('Failed to load products');
  });
});

describe('fetchProducts while loading', () => {
  it('does not start a second request while one is loading', async () => {
    const { promise: pending, resolve } = deferredResponse();
    const fetchMock = vi.fn<typeof fetch>().mockReturnValue(pending);
    vi.stubGlobal('fetch', fetchMock);

    const first = useShopStore.getState().fetchProducts();
    const second = useShopStore.getState().fetchProducts();

    expect(fetchMock).toHaveBeenCalledTimes(1);

    resolve(okResponse(products));
    await Promise.all([first, second]);
    expect(useShopStore.getState().status).toBe('success');
  });
});
