import { createContext, useContext, useEffect, useReducer, type ReactNode } from "react";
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

  return <CartContext.Provider value={{ cart, dispatch }}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}
