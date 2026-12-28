import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { CartItemRow } from '../components/CartItemRow.tsx';
import { useShopStore } from '../store/useShopStore.ts';

function CartShell({ children }: { children: ReactNode }) {
  return (
    <section className="cart-page">
      <h1>Cart</h1>
      {children}
    </section>
  );
}

export function CartPage() {
  const products = useShopStore((state) => state.products);
  const cart = useShopStore((state) => state.cart);
  const status = useShopStore((state) => state.status);
  const error = useShopStore((state) => state.error);

  if (status === 'idle' || status === 'loading') {
    return (
      <CartShell>
        <output className="loading-message">Loading products…</output>
      </CartShell>
    );
  }

  if (status === 'error') {
    return (
      <CartShell>
        <div role="alert" className="error-message">
          <p>{error ?? 'Failed to load products'}</p>
        </div>
        <Link to="/">Back to products</Link>
      </CartShell>
    );
  }

  const cartProducts = products.filter((product) => (cart[product.id] ?? 0) > 0);

  if (cartProducts.length === 0) {
    return (
      <CartShell>
        <p>Your cart is empty.</p>
        <Link to="/">Continue shopping</Link>
      </CartShell>
    );
  }

  return (
    <CartShell>
      <ul className="cart-list">
        {cartProducts.map((product) => (
          <li key={product.id}>
            <CartItemRow product={product} quantity={cart[product.id] ?? 0} />
          </li>
        ))}
      </ul>
    </CartShell>
  );
}
