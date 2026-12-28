import { ProductCard } from '../components/ProductCard.tsx';
import { useShopStore } from '../store/useShopStore.ts';

export function ProductsPage() {
  const products = useShopStore((state) => state.products);
  const status = useShopStore((state) => state.status);
  const error = useShopStore((state) => state.error);
  const fetchProducts = useShopStore((state) => state.fetchProducts);

  if (status === 'idle' || status === 'loading') {
    return (
      <section className="products-page">
        <h1>Products</h1>
        <output className="loading-message">Loading products…</output>
      </section>
    );
  }

  if (status === 'error') {
    return (
      <section className="products-page">
        <h1>Products</h1>
        <div role="alert" className="error-message">
          <p>{error ?? 'Failed to load products'}</p>
          <button type="button" onClick={() => void fetchProducts()}>
            Try again
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="products-page">
      <h1>Products</h1>
      <div className="product-grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
