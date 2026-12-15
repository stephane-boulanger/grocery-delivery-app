import type { CartLine, CartState } from "./cart";
import { emptyCart, mergeLines } from "./cart";

export const CART_STORAGE_KEY = "corner-basket:cart";
const SCHEMA_VERSION = 1;

interface StoredCart {
  version: typeof SCHEMA_VERSION;
  lines: CartLine[];
}

function isCartLine(value: unknown): value is CartLine {
  if (typeof value !== "object" || value === null) return false;
  const line = value as Record<string, unknown>;
  return (
    typeof line.productId === "string" &&
    typeof line.quantity === "number" &&
    Number.isInteger(line.quantity) &&
    line.quantity > 0
  );
}

/** Reads a saved cart; anything unreadable or from another version gives an empty cart. */
export function loadCart(storage: Pick<Storage, "getItem">): CartState {
  try {
    const raw = storage.getItem(CART_STORAGE_KEY);
    if (!raw) return emptyCart;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return emptyCart;
    const { version, lines } = parsed as Record<string, unknown>;
    if (version !== SCHEMA_VERSION || !Array.isArray(lines)) return emptyCart;
    return { lines: mergeLines(lines.filter(isCartLine)) };
  } catch {
    return emptyCart;
  }
}

export function saveCart(storage: Pick<Storage, "setItem">, state: CartState): void {
  const stored: StoredCart = { version: SCHEMA_VERSION, lines: state.lines };
  try {
    storage.setItem(CART_STORAGE_KEY, JSON.stringify(stored));
  } catch {
    // Storage full or disabled (private mode): the cart still works for this visit.
  }
}
