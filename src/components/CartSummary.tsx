import { Link } from '@tanstack/react-router';
import { selectCartCount, selectCartTotal, useShopStore } from '../store/useShopStore.ts';

export function CartSummary() {
  const count = useShopStore(selectCartCount);
  const total = useShopStore(selectCartTotal);

  return (
    <aside className="cart-summary" aria-label="Cart summary">
      <span>
        {count} {count === 1 ? 'item' : 'items'}
      </span>
      <span>Total: ${total.toFixed(2)}</span>
      <Link to="/cart">View cart</Link>
    </aside>
  );
}
