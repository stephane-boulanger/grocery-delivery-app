import { createContext, useContext, useEffect, useReducer, type ReactNode } from "react";
import { catalogApi } from "../api/catalog";
import { cartReducer, type CartAction, type CartState } from "./cart";
import { loadCart, saveCart } from "./storage";

interface CartContextValue {
  cart: CartState;
  dispatch: (action: CartAction) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, dispatch] = useReducer(cartReducer, undefined, () => loadCart(window.localStorage));

  useEffect(() => {
    saveCart(window.localStorage, cart);
  }, [cart]);

  // As soon as the catalogue loads, from any page and even after a failure, drop products
  // that left it and re-cap quantities, so every count and stepper agrees with the stock.
  useEffect(() => catalogApi.onLoaded((products) => dispatch({ type: "reconcile", products })), []);

  return <CartContext.Provider value={{ cart, dispatch }}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}
