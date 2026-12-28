import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Product {
  id: number;
  title: string;
  price: number;
  image: string;
}

export type Cart = Record<number, number>;
export type RequestStatus = 'idle' | 'loading' | 'success' | 'error';

export interface ShopState {
  products: Product[];
  cart: Cart;
  status: RequestStatus;
  error: string | null;
  addToCart: (id: number) => void;
  removeFromCart: (id: number) => void;
  setQuantity: (id: number, quantity: number) => void;
  fetchProducts: () => Promise<void>;
}

const PRODUCTS_URL = 'https://fakestoreapi.com/products';

export const useShopStore = create<ShopState>()(
  persist(
    (set, get) => ({
      products: [],
      cart: {},
      status: 'idle',
      error: null,
      fetchProducts: async () => {
        if (get().status === 'loading') return;
        set({ status: 'loading', error: null });
        try {
          const response = await fetch(PRODUCTS_URL);
          if (!response.ok) {
            throw new Error(`Failed to load products: ${response.status}`);
          }
          const products = (await response.json()) as Product[];
          set({ products, status: 'success' });
        } catch (error) {
          set({
            status: 'error',
            error: error instanceof Error ? error.message : 'Failed to load products',
          });
        }
      },
      addToCart: (id) =>
        set((state) => ({
          cart: { ...state.cart, [id]: 1 },
        })),
      removeFromCart: (id) =>
        set((state) => {
          if (!(id in state.cart)) return state;
          const cart = { ...state.cart };
          delete cart[id];
          return { cart };
        }),
      setQuantity: (id, quantity) => {
        if (!Number.isInteger(quantity) || quantity < 0) return;
        set((state) => {
          const cart = { ...state.cart };
          if (quantity === 0) {
            delete cart[id];
          } else {
            cart[id] = quantity;
          }
          return { cart };
        });
      },
    }),
    {
      name: 'h3nnessey-cart',
      partialize: (state) => ({ cart: state.cart }),
    },
  ),
);

export const selectCartCount = (state: ShopState): number =>
  Object.values(state.cart).reduce((count, quantity) => count + quantity, 0);

export const selectCartTotal = (state: ShopState): number =>
  state.products.reduce(
    (total, product) => total + product.price * (state.cart[product.id] ?? 0),
    0,
  );
