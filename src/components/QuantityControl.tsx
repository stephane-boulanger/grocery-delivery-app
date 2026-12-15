import { useEffect, useRef } from "react";
import { maxQuantity } from "../cart/cart";
import { useCart } from "../cart/CartContext";
import type { Product } from "../types";

type FocusTarget = "add" | "minus" | "plus";

/**
 * Add button, then a − / + stepper once the product is in the cart.
 * Each click that replaces or disables the clicked button hands focus to the control that takes its place,
 * so keyboard users never fall back to the top of the page.
 */
export function QuantityControl({ product }: { product: Product }) {
  const { cart, dispatch } = useCart();
  const quantity = cart.lines.find((line) => line.productId === product.id)?.quantity ?? 0;
  const max = maxQuantity(product.stock);
  const pendingFocus = useRef<FocusTarget | null>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const minusRef = useRef<HTMLButtonElement>(null);
  const plusRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const target = pendingFocus.current;
    pendingFocus.current = null;
    if (target === "add") addRef.current?.focus();
    else if (target === "minus") minusRef.current?.focus();
    else if (target === "plus") plusRef.current?.focus();
  }, [quantity]);

  if (max === 0) {
    return <p className="out-of-stock">Out of stock</p>;
  }
  const set = (next: number) => {
    if (next <= 0) pendingFocus.current = "add";
    else if (next >= max) pendingFocus.current = "minus";
    dispatch({ type: "setQuantity", productId: product.id, quantity: next, stock: product.stock });
  };
  if (quantity === 0) {
    return (
      <button
        ref={addRef}
        type="button"
        className="btn btn-primary"
        onClick={() => {
          pendingFocus.current = max > 1 ? "plus" : "minus";
          dispatch({ type: "add", productId: product.id, stock: product.stock });
        }}
        aria-label={`Add to cart: ${product.name}`}
      >
        Add to cart
      </button>
    );
  }
  return (
    <div className="stepper" role="group" aria-label={`Quantity of ${product.name}`}>
      <button
        ref={minusRef}
        type="button"
        className="btn btn-icon"
        onClick={() => set(quantity - 1)}
        aria-label={`Remove one ${product.name}`}
      >
        −
      </button>
      <output aria-live="polite">{quantity}</output>
      <button
        ref={plusRef}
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
