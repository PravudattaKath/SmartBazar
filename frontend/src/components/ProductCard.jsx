import { Link } from "react-router-dom";
import { Star, Heart, ShoppingCart } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useWishlist } from "../context/WishlistContext";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { CATALOG_ONLY } from "../services/productService";
import { API_CONFIGURED } from "../services/api";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const navigate = useNavigate();
  const wishlisted = isWishlisted?.(product.id);
  const [imageFailed, setImageFailed] = useState(false);
  const fallbackImage = `${import.meta.env.BASE_URL}images/products/${product.group || "home"}.svg`;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!user) return navigate("/login");
    await addToCart(product.id, 1);
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!user) return navigate("/login");
    await toggleWishlist(product.id);
  };

  const handleBuyNow = async (e) => {
    e.preventDefault();
    if (!user) return navigate("/login");
    await addToCart(product.id, 1);
    navigate("/checkout");
  };

  return (
    <Link
      to={`/product/${product.id}`}
      className="group flex flex-col rounded-card border border-line dark:border-ink-light/40 bg-white dark:bg-ink-light/20 overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition"
    >
      <div className="relative aspect-square bg-line/30 dark:bg-ink/40">
        <img
          src={imageFailed ? fallbackImage : product.image || fallbackImage}
          alt={product.name}
          className="w-full h-full object-cover"
          loading="lazy"
          onError={() => {
            if (!imageFailed) setImageFailed(true);
          }}
        />
        {product.discount_percent > 0 && (
          <span className="absolute top-2 left-2 bg-marigold text-ink text-[11px] font-semibold px-2 py-0.5 rounded">
            {product.discount_percent}% OFF
          </span>
        )}
        {(!CATALOG_ONLY || API_CONFIGURED) && <button
          onClick={handleWishlist}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center transition ${
            wishlisted
              ? "bg-marigold text-ink opacity-100"
              : "bg-white/90 dark:bg-ink/80 opacity-0 group-hover:opacity-100"
          }`}
        >
          <Heart size={14} fill={wishlisted ? "currentColor" : "none"} />
        </button>}
        {!product.in_stock && (
          <span className="absolute bottom-2 left-2 bg-ink/80 text-white text-[11px] px-2 py-0.5 rounded">
            Out of stock
          </span>
        )}
      </div>

      <div className="p-3 flex flex-col gap-1 flex-1">
        {product.brand && <span className="text-[11px] text-ink/50 dark:text-paper/50">{product.brand}</span>}
        <h3 className="text-sm font-medium leading-snug line-clamp-2">{product.name}</h3>

        <div className="flex items-center gap-1 text-xs text-teal">
          <Star size={12} fill="currentColor" />
          <span>{product.rating}</span>
          <span className="text-ink/40 dark:text-paper/40">({product.review_count})</span>
        </div>

        <div className="flex items-baseline gap-2 mt-1">
          <span className="font-semibold text-ink dark:text-paper">₹{product.final_price?.toLocaleString("en-IN")}</span>
          {product.discount_percent > 0 && (
            <span className="text-xs text-ink/40 dark:text-paper/40 line-through">
              ₹{product.price?.toLocaleString("en-IN")}
            </span>
          )}
        </div>

        {(!CATALOG_ONLY || API_CONFIGURED) && <div className="mt-auto pt-2 flex gap-2">
          <button
            onClick={handleAddToCart}
            disabled={!product.in_stock}
            className="flex-1 flex items-center justify-center gap-1 text-xs font-medium border border-ink/20 dark:border-paper/20 rounded-card py-1.5 hover:bg-ink hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            <ShoppingCart size={13} /> Add
          </button>
          <button
            onClick={handleBuyNow}
            disabled={!product.in_stock}
            className="flex-1 text-xs font-medium bg-marigold text-ink rounded-card py-1.5 hover:bg-marigold-dark disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            Buy Now
          </button>
        </div>}
      </div>
    </Link>
  );
}
