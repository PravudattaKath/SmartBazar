import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { cartService } from "../services/orderService";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [], saved_for_later: [], summary: { subtotal: 0, discount: 0, delivery: 0, total: 0 } });
  const [loading, setLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!user) {
      setCart({ items: [], saved_for_later: [], summary: { subtotal: 0, discount: 0, delivery: 0, total: 0 } });
      return;
    }
    setLoading(true);
    try {
      const data = await cartService.get();
      setCart(data);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = async (productId, quantity = 1) => {
    const data = await cartService.add(productId, quantity);
    setCart(data);
    return data;
  };

  const updateCartItem = async (productId, payload) => {
    const data = await cartService.update(productId, payload);
    setCart(data);
    return data;
  };

  const removeCartItem = async (productId) => {
    const data = await cartService.remove(productId);
    setCart(data);
    return data;
  };

  const cartCount = cart.items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, cartCount, loading, refreshCart, addToCart, updateCartItem, removeCartItem }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
