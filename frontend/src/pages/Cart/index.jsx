import { Link, useNavigate } from "react-router-dom";
import { Trash2, Minus, Plus } from "lucide-react";
import { useCart } from "../../context/CartContext";

export default function Cart() {
  const { cart, updateCartItem, removeCartItem } = useCart();
  const navigate = useNavigate();
  const { items, saved_for_later, summary } = cart;

  if (items.length === 0 && saved_for_later.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display font-bold text-xl mb-2">Your cart is empty</h1>
        <p className="text-ink/60 dark:text-paper/60 mb-6">Browse our catalog and add something you like.</p>
        <Link to="/products" className="bg-marigold text-ink px-5 py-2.5 rounded-card text-sm font-medium">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="font-display font-bold text-xl mb-6">Shopping Cart</h1>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-4">
          {items.map((line) => (
            <div key={line.product.id} className="flex gap-4 border border-line dark:border-ink-light/40 rounded-card p-3">
              <Link to={`/product/${line.product.id}`} className="w-20 h-20 shrink-0 bg-line/30 dark:bg-ink/40 rounded-card overflow-hidden">
                {line.product.image && <img src={line.product.image} alt={line.product.name} className="w-full h-full object-cover" />}
              </Link>
              <div className="flex-1">
                <Link to={`/product/${line.product.id}`} className="text-sm font-medium hover:underline">{line.product.name}</Link>
                <p className="text-sm text-ink/60 dark:text-paper/60 mt-1">₹{line.product.final_price.toLocaleString("en-IN")}</p>
                <div className="flex items-center gap-3 mt-2">
                  <div className="flex items-center border border-line dark:border-ink-light/50 rounded-card">
                    <button
                      onClick={() => updateCartItem(line.product.id, { quantity: Math.max(1, line.quantity - 1) })}
                      className="p-1.5"
                    ><Minus size={12} /></button>
                    <span className="px-3 text-sm">{line.quantity}</span>
                    <button
                      onClick={() => updateCartItem(line.product.id, { quantity: line.quantity + 1 })}
                      className="p-1.5"
                    ><Plus size={12} /></button>
                  </div>
                  <button
                    onClick={() => updateCartItem(line.product.id, { saved_for_later: true })}
                    className="text-xs text-teal hover:underline"
                  >
                    Save for later
                  </button>
                  <button onClick={() => removeCartItem(line.product.id)} className="text-xs text-red-500 hover:underline flex items-center gap-1">
                    <Trash2 size={12} /> Remove
                  </button>
                </div>
              </div>
              <p className="text-sm font-medium">₹{line.line_total.toLocaleString("en-IN")}</p>
            </div>
          ))}

          {saved_for_later.length > 0 && (
            <div className="mt-8">
              <h2 className="font-medium text-sm mb-3">Saved for Later</h2>
              {saved_for_later.map((line) => (
                <div key={line.product.id} className="flex gap-4 border border-line dark:border-ink-light/40 rounded-card p-3 mb-2">
                  <div className="w-16 h-16 shrink-0 bg-line/30 dark:bg-ink/40 rounded-card overflow-hidden">
                    {line.product.image && <img src={line.product.image} alt={line.product.name} className="w-full h-full object-cover" />}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{line.product.name}</p>
                    <button
                      onClick={() => updateCartItem(line.product.id, { saved_for_later: false })}
                      className="text-xs text-teal hover:underline mt-1"
                    >
                      Move to cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border border-line dark:border-ink-light/40 rounded-card p-5 h-fit">
          <h2 className="font-medium text-sm mb-4">Order Summary</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>₹{summary.subtotal.toLocaleString("en-IN")}</span></div>
            <div className="flex justify-between text-teal"><span>Discount</span><span>-₹{summary.discount.toLocaleString("en-IN")}</span></div>
            <div className="flex justify-between"><span>Delivery</span><span>{summary.delivery === 0 ? "Free" : `₹${summary.delivery}`}</span></div>
            <div className="border-t border-line dark:border-ink-light/40 pt-2 flex justify-between font-semibold">
              <span>Total</span><span>₹{summary.total.toLocaleString("en-IN")}</span>
            </div>
          </div>
          <button
            onClick={() => navigate("/checkout")}
            disabled={items.length === 0}
            className="w-full mt-5 bg-marigold text-ink rounded-card py-2.5 text-sm font-medium disabled:opacity-40"
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
}
