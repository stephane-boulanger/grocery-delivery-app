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

  // Once the catalogue is known, drop products that left it and re-cap quantities,
  // so the header count and the cart page always agree.
  useEffect(() => {
    let active = true;
    catalogApi.listProducts().then(
      (products) => {
        if (active) dispatch({ type: "reconcile", products });
      },
      () => undefined // The pages show the loading error; the cart is reconciled on the next successful load.
    );
    return () => {
      active = false;
    };
  }, []);

  return <CartContext.Provider value={{ cart, dispatch }}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}
