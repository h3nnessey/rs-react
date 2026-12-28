import { useEffect } from 'react';
import { Link, Outlet } from '@tanstack/react-router';
import { useShopStore } from '../store/useShopStore.ts';
import { CartSummary } from './CartSummary.tsx';
import { ThemeToggle } from './ThemeToggle.tsx';

export function RootLayout() {
  const fetchProducts = useShopStore((state) => state.fetchProducts);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  return (
    <div className="app">
      <header className="site-header">
        <Link to="/" className="brand">
          Mini-shop
        </Link>
        <nav className="site-nav" aria-label="Main navigation">
          <Link to="/">Products</Link>
          <Link to="/cart">Cart</Link>
        </nav>
        <div className="header-actions">
          <CartSummary />
          <ThemeToggle />
        </div>
      </header>
      <main className="page">
        <Outlet />
      </main>
    </div>
  );
}
