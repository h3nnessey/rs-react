import type { Product } from '../store/useShopStore.ts';
import { CartItemControls } from './CartItemControls.tsx';

interface CartItemRowProps {
  product: Product;
  quantity: number;
}

export function CartItemRow({ product, quantity }: CartItemRowProps) {
  return (
    <article className="cart-item">
      <img className="cart-item-image" src={product.image} alt={product.title} />
      <h2 className="cart-item-title">{product.title}</h2>
      <p className="cart-item-price">${product.price.toFixed(2)}</p>
      <CartItemControls quantity={quantity} product={product} />
    </article>
  );
}
