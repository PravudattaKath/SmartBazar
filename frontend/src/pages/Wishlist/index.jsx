import { Link } from "react-router-dom";
import { Heart, ShoppingCart, X } from "lucide-react";
import { useWishlist } from "../../context/WishlistContext";
import { useCart } from "../../context/CartContext";
import { Spinner } from "../../components/Loading";

export default function Wishlist() {
  const { items, loading, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  const moveToCart = async (product) => {
    await addToCart(product.id, 1);
    await removeFromWishlist(product.id);
  };

  if (loading) return <Spinner label="Loading wishlist…" />;

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <Heart className="mx-auto text-ink/20 dark:text-paper/20 mb-4" size={40} />
        <h1 className="font-display font-bold text-xl mb-2">Your wishlist is empty</h1>
        <p className="text-ink/60 dark:text-paper/60 mb-6">Tap the heart on any product to save it here.</p>
        <Link to="/products" className="bg-marigold text-ink px-5 py-2.5 rounded-card text-sm font-medium">
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="font-display font-bold text-xl mb-6">My Wishlist ({items.length})</h1>
      <div className="space-y-3">
        {items.map((product) => (
          <div key={product.id} className="flex items-center gap-4 border border-line dark:border-ink-light/40 rounded-card p-3">
            <Link to={`/product/${product.id}`} className="w-20 h-20 shrink-0 bg-line/30 dark:bg-ink/40 rounded-card overflow-hidden">
              {product.image && <img src={product.image} alt={product.name} className="w-full h-full object-cover" />}
            </Link>

            <div className="flex-1 min-w-0">
              <Link to={`/product/${product.id}`} className="text-sm font-medium hover:underline line-clamp-1">
                {product.name}
              </Link>
              {product.brand && <p className="text-xs text-ink/50 dark:text-paper/50">{product.brand}</p>}
              <div className="flex items-baseline gap-2 mt-1">
                <span className="font-semibold text-sm">₹{product.final_price?.toLocaleString("en-IN")}</span>
                {product.discount_percent > 0 && (
                  <span className="text-xs text-ink/40 dark:text-paper/40 line-through">
                    ₹{product.price?.toLocaleString("en-IN")}
                  </span>
                )}
              </div>
              {!product.in_stock && <p className="text-xs text-red-500 mt-1">Out of stock</p>}
            </div>

            <div className="flex flex-col sm:flex-row gap-2 shrink-0">
              <button
                onClick={() => moveToCart(product)}
                disabled={!product.in_stock}
                className="flex items-center justify-center gap-1.5 text-xs font-medium bg-marigold text-ink rounded-card px-3 py-2 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-marigold-dark transition"
              >
                <ShoppingCart size={13} /> Move to Cart
              </button>
              <button
                onClick={() => removeFromWishlist(product.id)}
                className="flex items-center justify-center gap-1.5 text-xs font-medium border border-line dark:border-ink-light/50 rounded-card px-3 py-2 hover:bg-line/40 dark:hover:bg-ink-light/30 transition"
              >
                <X size={13} /> Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
