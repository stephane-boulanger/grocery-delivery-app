import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { catalogApi } from "../api/catalog";
import { MINIMUM_ORDER_CENTS, summarizeCart, type CartSummary } from "../cart/cart";
import { useCart } from "../cart/CartContext";
import { ProductImage } from "../components/ProductImage";
import { QuantityControl } from "../components/QuantityControl";
import { LoadingMessage, StatusMessage } from "../components/StatusMessage";
import { useCatalogReload } from "../components/ShopLayout";
import { useAsync } from "../hooks/useAsync";
import { formatPrice } from "../lib/money";

function Totals({ summary }: { summary: CartSummary }) {
  return (
    <dl className="totals">
      <dt>Subtotal</dt>
      <dd>{formatPrice(summary.subtotalCents)}</dd>
      <dt>Delivery</dt>
      <dd>{summary.deliveryFeeCents === 0 ? "Free" : formatPrice(summary.deliveryFeeCents)}</dd>
      <dt className="totals-total">Total</dt>
      <dd className="totals-total">{formatPrice(summary.totalCents)}</dd>
    </dl>
  );
}

export function CartPage() {
  const { cart, dispatch } = useCart();
  const [placed, setPlaced] = useState<CartSummary | null>(null);
  const { attempt, retry } = useCatalogReload();
  const [state] = useAsync(() => catalogApi.listProducts(), `all-products#${attempt}`);
  const listRef = useRef<HTMLUListElement>(null);
  const browseRef = useRef<HTMLAnchorElement>(null);
  const previousLineIds = useRef<string[] | null>(null);
  const lineIds = cart.lines.map((line) => line.productId).join(",");

  // When a line leaves the cart (Remove, or − down to zero) its buttons disappear with it.
  // If focus went with them, hand it to the next line's Remove button, or to "Browse products" once empty.
  useEffect(() => {
    const before = previousLineIds.current;
    const after = lineIds ? lineIds.split(",") : [];
    previousLineIds.current = after;
    if (!before || after.length >= before.length) return;
    const active = document.activeElement;
    if (active && active !== document.body) return;
    const removedIndex = Math.max(0, before.findIndex((id) => !after.includes(id)));
    const removeButtons = listRef.current?.querySelectorAll<HTMLButtonElement>(".cart-line-remove");
    if (removeButtons && removeButtons.length > 0) {
      removeButtons[Math.min(removedIndex, removeButtons.length - 1)]?.focus();
    } else {
      browseRef.current?.focus();
    }
  }, [lineIds]);

  if (placed) {
    return (
      <section className="order-confirmed" aria-labelledby="confirmed-heading">
        <h1 id="confirmed-heading" tabIndex={-1} ref={(node) => node?.focus()}>
          Order placed
        </h1>
        <p>
          This is a demo: nothing is charged and nothing will be delivered. {placed.itemCount}{" "}
          {placed.itemCount === 1 ? "item" : "items"}, total {formatPrice(placed.totalCents)}.
        </p>
        <Link className="btn btn-primary" to="/products">
          Continue shopping
        </Link>
      </section>
    );
  }
  if (state.status === "loading") return <LoadingMessage label="Loading your cart…" />;
  if (state.status === "error") {
    return (
      <StatusMessage title="We couldn't load your cart." tone="error">
        <button type="button" className="btn btn-primary" onClick={retry}>
          Try again
        </button>
      </StatusMessage>
    );
  }

  const summary = summarizeCart(cart, state.data);
  if (summary.itemCount === 0) {
    return (
      <section aria-labelledby="cart-heading">
        <h1 id="cart-heading">Your cart</h1>
        <StatusMessage title="Your cart is empty." level={2}>
          <Link ref={browseRef} to="/products">Browse products</Link>
        </StatusMessage>
      </section>
    );
  }

  return (
    <section aria-labelledby="cart-heading" className="cart">
      <h1 id="cart-heading">Your cart</h1>
      <ul className="cart-lines" ref={listRef}>
        {summary.lines.map(({ product, lineTotalCents }) => (
          <li key={product.id} className="cart-line">
            <ProductImage productId={product.id} name={product.name} categoryId={product.categoryId} size={64} />
            <div className="cart-line-info">
              <Link to={`/products/${product.id}`}>{product.name}</Link>
              <span className="product-meta">
                {formatPrice(product.priceCents)} · {product.unit}
              </span>
            </div>
            <QuantityControl product={product} />
            <span className="cart-line-total">{formatPrice(lineTotalCents)}</span>
            <button
              type="button"
              className="btn btn-link cart-line-remove"
              onClick={() => dispatch({ type: "remove", productId: product.id })}
              aria-label={`Remove ${product.name} from cart`}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      <div className="cart-summary">
        <Totals summary={summary} />
        <p className="cart-hint" role="status">
          {summary.missingForMinimumCents > 0
            ? `Add ${formatPrice(summary.missingForMinimumCents)} more to reach the ${formatPrice(MINIMUM_ORDER_CENTS)} minimum order.`
            : summary.missingForFreeDeliveryCents > 0
              ? `Add ${formatPrice(summary.missingForFreeDeliveryCents)} more for free delivery.`
              : "Delivery is free."}
        </p>
        <button
          type="button"
          className="btn btn-primary btn-wide"
          disabled={!summary.canCheckout}
          onClick={() => {
            setPlaced(summary);
            dispatch({ type: "clear" });
          }}
        >
          Place order (demo)
        </button>
      </div>
    </section>
  );
}
