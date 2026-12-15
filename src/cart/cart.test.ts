import { describe, expect, it } from "vitest";
import type { Product } from "../types";
import {
  DELIVERY_FEE_CENTS,
  MAX_QUANTITY_PER_ITEM,
  cartReducer,
  emptyCart,
  quantityOf,
  summarizeCart,
} from "./cart";
import { CART_STORAGE_KEY, loadCart, saveCart } from "./storage";

const product = (id: string, priceCents: number, stock = 50): Product => ({
  id,
  name: id,
  categoryId: "pantry",
  unit: "1",
  priceCents,
  stock,
  description: "",
});

describe("cartReducer", () => {
  it("adds a product, then increments it", () => {
    let state = cartReducer(emptyCart, { type: "add", productId: "rice", stock: 5 });
    state = cartReducer(state, { type: "add", productId: "rice", stock: 5 });
    expect(state.lines).toEqual([{ productId: "rice", quantity: 2 }]);
  });

  it("never goes above the stock", () => {
    let state = emptyCart;
    for (let i = 0; i < 4; i += 1) state = cartReducer(state, { type: "add", productId: "cheese", stock: 3 });
    expect(quantityOf(state, "cheese")).toBe(3);
  });

  it("never goes above the per-item cap", () => {
    const state = cartReducer(emptyCart, { type: "setQuantity", productId: "milk", quantity: 99, stock: 50 });
    expect(quantityOf(state, "milk")).toBe(MAX_QUANTITY_PER_ITEM);
  });

  it("does not add an out-of-stock product", () => {
    const state = cartReducer(emptyCart, { type: "add", productId: "coffee", stock: 0 });
    expect(state).toBe(emptyCart);
  });

  it("removes a line when its quantity is set to 0 or below", () => {
    const one = cartReducer(emptyCart, { type: "add", productId: "rice", stock: 5 });
    expect(cartReducer(one, { type: "setQuantity", productId: "rice", quantity: 0, stock: 5 })).toEqual(emptyCart);
    expect(cartReducer(one, { type: "setQuantity", productId: "rice", quantity: -3, stock: 5 })).toEqual(emptyCart);
  });

  it("ignores a quantity that is not a number", () => {
    const one = cartReducer(emptyCart, { type: "add", productId: "rice", stock: 5 });
    expect(cartReducer(one, { type: "setQuantity", productId: "rice", quantity: Number.NaN, stock: 5 })).toEqual(emptyCart);
  });

  it("removes and clears without touching the previous state", () => {
    const two = cartReducer(cartReducer(emptyCart, { type: "add", productId: "a", stock: 5 }), {
      type: "add",
      productId: "b",
      stock: 5,
    });
    const snapshot = structuredClone(two);
    expect(cartReducer(two, { type: "remove", productId: "a" }).lines).toEqual([{ productId: "b", quantity: 1 }]);
    expect(cartReducer(two, { type: "clear" })).toEqual(emptyCart);
    expect(two).toEqual(snapshot);
  });
});

describe("summarizeCart", () => {
  const products = [product("oil", 749), product("pasta", 139), product("cheese", 389, 2)];

  it("is all zeros for an empty cart", () => {
    expect(summarizeCart(emptyCart, products)).toMatchObject({
      itemCount: 0,
      subtotalCents: 0,
      deliveryFeeCents: 0,
      totalCents: 0,
      canCheckout: false,
    });
  });

  it("blocks checkout under the minimum order and charges delivery", () => {
    const summary = summarizeCart({ lines: [{ productId: "pasta", quantity: 3 }] }, products);
    expect(summary.subtotalCents).toBe(417);
    expect(summary.deliveryFeeCents).toBe(DELIVERY_FEE_CENTS);
    expect(summary.missingForMinimumCents).toBe(583);
    expect(summary.canCheckout).toBe(false);
  });

  it("allows checkout from the minimum and makes delivery free from the threshold", () => {
    const paid = summarizeCart({ lines: [{ productId: "oil", quantity: 2 }] }, products);
    expect(paid).toMatchObject({ subtotalCents: 1498, totalCents: 1797, canCheckout: true, missingForFreeDeliveryCents: 1502 });
    const free = summarizeCart({ lines: [{ productId: "oil", quantity: 4 }] }, products);
    expect(free).toMatchObject({ subtotalCents: 2996, deliveryFeeCents: DELIVERY_FEE_CENTS });
    const freeAtThreshold = summarizeCart(
      { lines: [{ productId: "oil", quantity: 4 }, { productId: "pasta", quantity: 1 }] },
      products
    );
    expect(freeAtThreshold).toMatchObject({ subtotalCents: 3135, deliveryFeeCents: 0, missingForFreeDeliveryCents: 0 });
  });

  it("skips unknown products and caps a saved quantity to the current stock", () => {
    const summary = summarizeCart(
      { lines: [{ productId: "ghost", quantity: 1 }, { productId: "cheese", quantity: 5 }] },
      products
    );
    expect(summary.lines.map((line) => [line.product.id, line.quantity])).toEqual([["cheese", 2]]);
    expect(summary.subtotalCents).toBe(778);
  });
});

describe("cart storage", () => {
  const memory = (initial?: string) => {
    const data = new Map<string, string>(initial === undefined ? [] : [[CART_STORAGE_KEY, initial]]);
    return {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => void data.set(key, value),
    };
  };

  it("round-trips a cart", () => {
    const storage = memory();
    saveCart(storage, { lines: [{ productId: "rice", quantity: 2 }] });
    expect(loadCart(storage)).toEqual({ lines: [{ productId: "rice", quantity: 2 }] });
  });

  it.each([
    ["nothing saved", undefined],
    ["broken JSON", "{oops"],
    ["another schema version", JSON.stringify({ version: 2, lines: [{ productId: "rice", quantity: 1 }] })],
    ["a non-array lines field", JSON.stringify({ version: 1, lines: "rice" })],
  ])("gives an empty cart for %s", (_label, saved) => {
    expect(loadCart(memory(saved))).toEqual(emptyCart);
  });

  it("drops invalid lines and keeps the valid ones", () => {
    const saved = JSON.stringify({
      version: 1,
      lines: [{ productId: "rice", quantity: 1 }, { productId: "oil", quantity: 0 }, { quantity: 2 }, null],
    });
    expect(loadCart(memory(saved))).toEqual({ lines: [{ productId: "rice", quantity: 1 }] });
  });

  it("keeps working when storage refuses to write", () => {
    const full = { setItem: () => { throw new Error("QuotaExceededError"); } };
    expect(() => saveCart(full, emptyCart)).not.toThrow();
  });
});
