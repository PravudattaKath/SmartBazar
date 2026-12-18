import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { wishlistService } from "../services/orderService";
import { useAuth } from "./AuthContext";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]); // full product card_dicts, used by the Wishlist page
  const [ids, setIds] = useState(new Set()); // product id set, used for the heart toggle state everywhere else
  const [loading, setLoading] = useState(false);

  const refreshWishlist = useCallback(async () => {
    if (!user) {
      setItems([]);
      setIds(new Set());
      return;
    }
    setLoading(true);
    try {
      const data = await wishlistService.get();
      setItems(data.items);
      setIds(new Set(data.items.map((p) => p.id)));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist]);

  const addToWishlist = async (productId) => {
    await wishlistService.add(productId);
    setIds((prev) => new Set(prev).add(productId));
    await refreshWishlist();
  };

  const removeFromWishlist = async (productId) => {
    await wishlistService.remove(productId);
    setIds((prev) => {
      const next = new Set(prev);
      next.delete(productId);
      return next;
    });
    setItems((prev) => prev.filter((p) => p.id !== productId));
  };

  const toggleWishlist = async (productId) => {
    if (ids.has(productId)) await removeFromWishlist(productId);
    else await addToWishlist(productId);
  };

  const isWishlisted = (productId) => ids.has(productId);

  return (
    <WishlistContext.Provider
      value={{ items, loading, refreshWishlist, addToWishlist, removeFromWishlist, toggleWishlist, isWishlisted }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);
