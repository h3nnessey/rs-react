import { useShopStore, type Product } from '../store/useShopStore';

interface CartItemControlsProps {
  product: Product;
  quantity: number;
}

export const CartItemControls = ({ product, quantity }: CartItemControlsProps) => {
  const setQuantity = useShopStore((state) => state.setQuantity);
  const removeFromCart = useShopStore((state) => state.removeFromCart);

  return (
    <>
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
      <p className="cart-item-subtotal">${(product.price * quantity).toFixed(2)} total</p>
      <button
        type="button"
        aria-label={`Remove ${product.title} from cart`}
        onClick={() => removeFromCart(product.id)}
      >
        Remove
      </button>
    </>
  );
};
