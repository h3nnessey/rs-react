import type { Product } from '../store/useShopStore.ts';
import { useShopStore } from '../store/useShopStore.ts';
import { CartItemControls } from './CartItemControls.tsx';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const addToCart = useShopStore((state) => state.addToCart);
  const inCart = useShopStore((state) => !!state.cart[product.id]);
  const quantity = useShopStore((state) => state.cart[product.id] ?? 0);

  return (
    <article className="product-card">
      <img className="product-card-image" src={product.image} alt={product.title} />
      <h2 className="product-card-title">{product.title}</h2>
      <p className="product-card-price">${product.price.toFixed(2)}</p>
      {inCart ? (
        <CartItemControls quantity={quantity} product={product} />
      ) : (
        <button
          type="button"
          className="button"
          aria-label={`Add ${product.title} to cart`}
          onClick={() => addToCart(product.id)}
        >
          Add to cart
        </button>
      )}
    </article>
  );
}
