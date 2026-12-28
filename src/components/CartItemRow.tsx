import type { Product } from '../store/useShopStore.ts';
import { useShopStore } from '../store/useShopStore.ts';

interface CartItemRowProps {
  product: Product;
  quantity: number;
}

export function CartItemRow({ product, quantity }: CartItemRowProps) {
  const setQuantity = useShopStore((state) => state.setQuantity);
  const removeFromCart = useShopStore((state) => state.removeFromCart);

  return (
    <article className="cart-item">
      <img className="cart-item-image" src={product.image} alt={product.title} />
      <h2 className="cart-item-title">{product.title}</h2>
      <p className="cart-item-price">${product.price.toFixed(2)}</p>
      <fieldset className="quantity-control" aria-label={`Quantity for ${product.title}`}>
        <button
          type="button"
          aria-label={`Decrease quantity of ${product.title}`}
          onClick={() => setQuantity(product.id, quantity - 1)}
        >
          −
        </button>
        <span className="quantity-value">{quantity}</span>
        <button
          type="button"
          aria-label={`Increase quantity of ${product.title}`}
          onClick={() => setQuantity(product.id, quantity + 1)}
        >
          +
        </button>
      </fieldset>
      <p className="cart-item-subtotal">${(product.price * quantity).toFixed(2)}</p>
      <button
        type="button"
        aria-label={`Remove ${product.title} from cart`}
        onClick={() => removeFromCart(product.id)}
      >
        Remove
      </button>
    </article>
  );
}
