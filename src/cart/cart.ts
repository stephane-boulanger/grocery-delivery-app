import type { Product } from "../types";

/** Per-product cap, on top of the stock limit. */
export const MAX_QUANTITY_PER_ITEM = 10;
export const MINIMUM_ORDER_CENTS = 1000;
export const DELIVERY_FEE_CENTS = 299;
export const FREE_DELIVERY_FROM_CENTS = 3000;

export interface CartLine {
  productId: string;
  quantity: number;
}

export interface CartState {
  lines: CartLine[];
}

export type CartAction =
  | { type: "add"; productId: string; stock: number }
  | { type: "setQuantity"; productId: string; quantity: number; stock: number }
  | { type: "remove"; productId: string }
  | { type: "clear" }
  /** Drops products that left the catalogue and caps quantities to the current stock. */
  | { type: "reconcile"; products: readonly Pick<Product, "id" | "stock">[] };

export const emptyCart: CartState = { lines: [] };

export function maxQuantity(stock: number): number {
  return Math.max(0, Math.min(stock, MAX_QUANTITY_PER_ITEM));
}

function clampQuantity(quantity: number, stock: number): number {
  if (!Number.isFinite(quantity)) return 0;
  return Math.max(0, Math.min(Math.trunc(quantity), maxQuantity(stock)));
}

function withQuantity(state: CartState, productId: string, quantity: number): CartState {
  const exists = state.lines.some((line) => line.productId === productId);
  if (quantity === 0) {
    return exists ? { lines: state.lines.filter((line) => line.productId !== productId) } : state;
  }
  if (!exists) return { lines: [...state.lines, { productId, quantity }] };
  return {
    lines: state.lines.map((line) =>
      line.productId === productId ? { ...line, quantity } : line
    ),
  };
}

/** One line per product: duplicate lines (e.g. from an edited saved cart) are summed. */
export function mergeLines(lines: readonly CartLine[]): CartLine[] {
  const totals = new Map<string, number>();
  for (const { productId, quantity } of lines) {
    totals.set(productId, (totals.get(productId) ?? 0) + quantity);
  }
  return [...totals].map(([productId, quantity]) => ({ productId, quantity }));
}

export function quantityOf(state: CartState, productId: string): number {
  return state.lines.find((line) => line.productId === productId)?.quantity ?? 0;
}

/** Pure reducer: every quantity stays between 0 and maxQuantity(stock). */
export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "add":
      return withQuantity(
        state,
        action.productId,
        clampQuantity(quantityOf(state, action.productId) + 1, action.stock)
      );
    case "setQuantity":
      return withQuantity(state, action.productId, clampQuantity(action.quantity, action.stock));
    case "remove":
      return withQuantity(state, action.productId, 0);
    case "clear":
      return emptyCart;
    case "reconcile": {
      const stockById = new Map(action.products.map((product) => [product.id, product.stock]));
      const lines = mergeLines(state.lines)
        .map(({ productId, quantity }) => ({
          productId,
          quantity: clampQuantity(quantity, stockById.get(productId) ?? 0),
        }))
        .filter((line) => line.quantity > 0);
      const unchanged =
        lines.length === state.lines.length &&
        lines.every((line, index) => {
          const previous = state.lines[index];
          return previous?.productId === line.productId && previous.quantity === line.quantity;
        });
      return unchanged ? state : { lines };
    }
  }
}

export interface SummaryLine {
  product: Product;
  quantity: number;
  lineTotalCents: number;
}

export interface CartSummary {
  lines: SummaryLine[];
  itemCount: number;
  subtotalCents: number;
  deliveryFeeCents: number;
  totalCents: number;
  /** How much is missing to reach the minimum order; 0 when it is reached. */
  missingForMinimumCents: number;
  /** How much is missing for free delivery; 0 when delivery is free. */
  missingForFreeDeliveryCents: number;
  canCheckout: boolean;
}

/** Computes totals in integer cents. Lines whose product is unknown are skipped. */
export function summarizeCart(state: CartState, products: readonly Product[]): CartSummary {
  const byId = new Map(products.map((product) => [product.id, product]));
  const lines: SummaryLine[] = [];
  for (const line of mergeLines(state.lines)) {
    const product = byId.get(line.productId);
    const quantity = product ? Math.min(line.quantity, maxQuantity(product.stock)) : 0;
    if (product && quantity > 0) {
      lines.push({ product, quantity, lineTotalCents: product.priceCents * quantity });
    }
  }
  const subtotalCents = lines.reduce((sum, line) => sum + line.lineTotalCents, 0);
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const freeDelivery = subtotalCents >= FREE_DELIVERY_FROM_CENTS;
  const deliveryFeeCents = itemCount === 0 || freeDelivery ? 0 : DELIVERY_FEE_CENTS;
  const missingForMinimumCents = Math.max(0, MINIMUM_ORDER_CENTS - subtotalCents);
  return {
    lines,
    itemCount,
    subtotalCents,
    deliveryFeeCents,
    totalCents: subtotalCents + deliveryFeeCents,
    missingForMinimumCents,
    missingForFreeDeliveryCents: freeDelivery ? 0 : FREE_DELIVERY_FROM_CENTS - subtotalCents,
    canCheckout: itemCount > 0 && missingForMinimumCents === 0,
  };
}
