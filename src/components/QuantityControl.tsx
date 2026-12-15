import { maxQuantity } from "../cart/cart";
import { useCart } from "../cart/CartContext";
import type { Product } from "../types";

/** Add button, then a − / + stepper once the product is in the cart. */
export function QuantityControl({ product }: { product: Product }) {
  const { cart, dispatch } = useCart();
  const quantity = cart.lines.find((line) => line.productId === product.id)?.quantity ?? 0;
  const max = maxQuantity(product.stock);

  if (max === 0) {
    return <p className="out-of-stock">Out of stock</p>;
  }
  if (quantity === 0) {
    return (
      <button
        type="button"
        className="btn btn-primary"
        onClick={() => dispatch({ type: "add", productId: product.id, stock: product.stock })}
        aria-label={`Add to cart: ${product.name}`}
      >
        Add to cart
      </button>
    );
  }
  const set = (next: number) =>
    dispatch({ type: "setQuantity", productId: product.id, quantity: next, stock: product.stock });
  return (
    <div className="stepper" role="group" aria-label={`Quantity of ${product.name}`}>
      <button type="button" className="btn btn-icon" onClick={() => set(quantity - 1)} aria-label={`Remove one ${product.name}`}>
        −
      </button>
      <output aria-live="polite">{quantity}</output>
      <button
        type="button"
        className="btn btn-icon"
        onClick={() => set(quantity + 1)}
        disabled={quantity >= max}
        aria-label={`Add one ${product.name}`}
      >
        +
      </button>
      {quantity >= max && <span className="stepper-note">Max {max}</span>}
    </div>
  );
}
