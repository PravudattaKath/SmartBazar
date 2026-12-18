import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Star, Heart } from "lucide-react";
import { productService, recommendationService } from "../../services/productService";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { useWishlist } from "../../context/WishlistContext";
import ProductGrid from "../../components/ProductGrid";
import { Spinner } from "../../components/Loading";
import { CATALOG_ONLY } from "../../services/productService";
import { API_CONFIGURED } from "../../services/api";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [color, setColor] = useState(null);
  const [size, setSize] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setProduct(null);
    setNotFound(false);
    productService
      .detail(id)
      .then((data) => {
        setProduct(data.product);
        setColor(data.product.colors?.[0] || null);
        setSize(data.product.sizes?.[0] || null);
      })
      .catch(() => setNotFound(true));

    recommendationService.get({ product_id: id }).then((r) => {
      setSimilar(r.data.similar_products || []);
    });
  }, [id]);

  if (notFound) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display font-bold text-xl mb-2">This product could not be found</h1>
        <p className="text-ink/60 dark:text-paper/60">It may have been removed or the link is incorrect.</p>
      </div>
    );
  }
  if (!product) return <Spinner label="Loading product…" />;

  const handleAddToCart = async () => {
    if (!user) return navigate("/login");
    await addToCart(product.id, 1);
  };
  const handleBuyNow = async () => {
    if (!user) return navigate("/login");
    await addToCart(product.id, 1);
    navigate("/checkout");
  };
  const handleWishlist = async () => {
    if (!user) return navigate("/login");
    await toggleWishlist(product.id);
  };
  const wishlisted = isWishlisted?.(product.id);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid md:grid-cols-2 gap-10">
        <div className="aspect-square bg-line/30 dark:bg-ink/40 rounded-card overflow-hidden">
          <img
            src={product.images?.[0] || `${import.meta.env.BASE_URL}images/products/${product.group || "home"}.svg`}
            alt={product.name}
            className="w-full h-full object-cover"
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = `${import.meta.env.BASE_URL}images/products/${product.group || "home"}.svg`;
            }}
          />
        </div>

        <div>
          {product.brand && <p className="text-sm text-ink/50 dark:text-paper/50">{product.brand}</p>}
          <h1 className="font-display font-bold text-2xl mt-1">{product.name}</h1>

          <div className="flex items-center gap-1 text-sm text-teal mt-2">
            <Star size={14} fill="currentColor" />
            <span>{product.rating}</span>
            <span className="text-ink/40 dark:text-paper/40">({product.review_count} reviews)</span>
          </div>

          <div className="flex items-baseline gap-3 mt-4">
            <span className="font-display font-bold text-2xl">₹{product.final_price?.toLocaleString("en-IN")}</span>
            {product.discount_percent > 0 && (
              <>
                <span className="text-ink/40 dark:text-paper/40 line-through">₹{product.price?.toLocaleString("en-IN")}</span>
                <span className="text-teal font-medium text-sm">{product.discount_percent}% off</span>
              </>
            )}
          </div>

          <p className="mt-4 text-sm text-ink/70 dark:text-paper/70 leading-relaxed">{product.description}</p>

          {product.colors?.length > 0 && (
            <div className="mt-5">
              <p className="text-sm font-medium mb-2">Color</p>
              <div className="flex gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    className={`text-xs px-3 py-1.5 rounded-card border ${color === c ? "border-ink dark:border-marigold bg-ink text-paper dark:bg-marigold dark:text-ink" : "border-line dark:border-ink-light/50"}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.sizes?.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-medium mb-2">Size</p>
              <div className="flex gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSize(s)}
                    className={`text-xs w-9 h-9 rounded-card border ${size === s ? "border-ink dark:border-marigold bg-ink text-paper dark:bg-marigold dark:text-ink" : "border-line dark:border-ink-light/50"}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <p className="mt-5 text-sm">
            {product.in_stock ? (
              <span className="text-teal font-medium">In stock ({product.stock} available)</span>
            ) : (
              <span className="text-red-500 font-medium">Out of stock</span>
            )}
          </p>
          <p className="text-sm text-ink/60 dark:text-paper/60 mt-1">Estimated delivery: 3-5 business days</p>

          {(!CATALOG_ONLY || API_CONFIGURED) && <div className="flex gap-3 mt-6">
            <button
              onClick={handleAddToCart}
              disabled={!product.in_stock}
              className="flex-1 border border-ink/20 dark:border-paper/20 rounded-card py-3 text-sm font-medium hover:bg-ink hover:text-white disabled:opacity-40 transition"
            >
              Add to Cart
            </button>
            <button
              onClick={handleBuyNow}
              disabled={!product.in_stock}
              className="flex-1 bg-marigold text-ink rounded-card py-3 text-sm font-medium hover:bg-marigold-dark disabled:opacity-40 transition"
            >
              Buy Now
            </button>
            <button
              onClick={handleWishlist}
              className={`border rounded-card px-4 transition ${
                wishlisted
                  ? "border-marigold bg-marigold text-ink"
                  : "border-line dark:border-ink-light/50 hover:border-marigold"
              }`}
              aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            >
              <Heart size={18} fill={wishlisted ? "currentColor" : "none"} />
            </button>
          </div>}

          {product.specifications && Object.keys(product.specifications).length > 0 && (
            <div className="mt-8">
              <h3 className="font-medium text-sm mb-2">Specifications</h3>
              <table className="text-sm w-full">
                <tbody>
                  {Object.entries(product.specifications).map(([k, v]) => (
                    <tr key={k} className="border-b border-line dark:border-ink-light/30">
                      <td className="py-1.5 text-ink/50 dark:text-paper/50 pr-4">{k}</td>
                      <td className="py-1.5">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {similar.length > 0 && (
        <div className="mt-14">
          <h2 className="font-display font-bold text-lg mb-4">Similar & Recommended Products</h2>
          <ProductGrid products={similar} />
        </div>
      )}
    </div>
  );
}
