import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, AlertCircle } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { orderService } from "../../services/orderService";
import { paymentService } from "../../services/paymentService";
import { useAuth } from "../../context/AuthContext";

const PAYMENT_METHODS = ["Cash on Delivery", "UPI", "Credit/Debit Card", "Net Banking"];
const BANKS = ["State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank", "Punjab National Bank", "Kotak Mahindra Bank"];

export default function Checkout() {
  const { cart, refreshCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [address, setAddress] = useState({
    full_name: user?.full_name || "", phone: user?.phone_number || "",
    line1: user?.address || "", city: "", state: "", pincode: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");
  const [card, setCard] = useState({ card_number: "", expiry: "", cvv: "", name_on_card: "" });
  const [upiId, setUpiId] = useState("");
  const [bank, setBank] = useState("");

  const [paying, setPaying] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [confirmedPaymentId, setConfirmedPaymentId] = useState(null); // successful payment, ready to place order

  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");

  const { summary, items } = cart;
  const addressComplete = address.full_name && address.phone && address.line1 && address.city && address.state && address.pincode;

  // Whenever the chosen method or its details change, any prior successful
  // payment for a different method/detail set is no longer valid to reuse.
  const resetPaymentState = () => { setConfirmedPaymentId(null); setPaymentError(""); };

  const handlePayNow = async () => {
    setPaying(true);
    setPaymentError("");
    try {
      const { payment_id } = await paymentService.initiate(paymentMethod, summary.total);
      let confirmPayload = {};
      if (paymentMethod === "Credit/Debit Card") confirmPayload = card;
      else if (paymentMethod === "UPI") confirmPayload = { upi_id: upiId };
      else if (paymentMethod === "Net Banking") confirmPayload = { bank };

      const result = await paymentService.confirm(payment_id, confirmPayload);
      if (result.success) {
        setConfirmedPaymentId(payment_id);
        setStep(3);
      } else {
        setPaymentError(result.payment?.failure_reason || "Payment could not be completed.");
      }
    } catch (err) {
      const apiMessage = err.response?.data?.errors
        ? Object.values(err.response.data.errors).flat().join(" ")
        : err.response?.data?.message;
      setPaymentError(apiMessage || "Payment could not be completed. Please check your details and try again.");
    } finally {
      setPaying(false);
    }
  };

  const placeOrder = async () => {
    setPlacing(true);
    setError("");
    try {
      const payload = { delivery_address: address, payment_method: paymentMethod };
      if (paymentMethod !== "Cash on Delivery") payload.payment_id = confirmedPaymentId;
      const data = await orderService.place(payload);
      await refreshCart();
      navigate(`/order-success/${data.order.id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Could not place your order. Please try again.");
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="font-display font-bold text-xl mb-6">Checkout</h1>

      <div className="flex gap-3 mb-8 text-sm">
        {["Address", "Payment", "Review"].map((label, i) => (
          <div key={label} className={`px-3 py-1.5 rounded-card ${step === i + 1 ? "bg-ink text-paper" : "border border-line dark:border-ink-light/50"}`}>
            {i + 1}. {label}
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-3 max-w-md">
          {[
            ["full_name", "Full Name"], ["phone", "Phone Number"], ["line1", "Address Line"],
            ["city", "City"], ["state", "State"], ["pincode", "Pincode"],
          ].map(([field, label]) => (
            <input
              key={field}
              placeholder={label}
              value={address[field]}
              onChange={(e) => setAddress((a) => ({ ...a, [field]: e.target.value }))}
              className="w-full px-3 py-2 text-sm rounded-card border border-line dark:border-ink-light/50 bg-transparent"
            />
          ))}
          <button
            onClick={() => setStep(2)}
            disabled={!addressComplete}
            className="bg-marigold text-ink rounded-card px-5 py-2.5 text-sm font-medium disabled:opacity-40"
          >
            Continue to Payment
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4 max-w-md">
          <div className="space-y-2">
            {PAYMENT_METHODS.map((m) => (
              <label key={m} className="flex items-center gap-2 border border-line dark:border-ink-light/50 rounded-card px-4 py-3 cursor-pointer">
                <input
                  type="radio" name="payment" checked={paymentMethod === m}
                  onChange={() => { setPaymentMethod(m); resetPaymentState(); }}
                />
                <span className="text-sm">{m}</span>
              </label>
            ))}
          </div>

          {paymentMethod === "Credit/Debit Card" && (
            <div className="space-y-2 border border-line dark:border-ink-light/40 rounded-card p-4">
              <input
                placeholder="Card number" value={card.card_number}
                onChange={(e) => { setCard((c) => ({ ...c, card_number: e.target.value })); resetPaymentState(); }}
                className="w-full px-3 py-2 text-sm rounded-card border border-line dark:border-ink-light/50 bg-transparent"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  placeholder="MM/YY" value={card.expiry}
                  onChange={(e) => { setCard((c) => ({ ...c, expiry: e.target.value })); resetPaymentState(); }}
                  className="px-3 py-2 text-sm rounded-card border border-line dark:border-ink-light/50 bg-transparent"
                />
                <input
                  placeholder="CVV" value={card.cvv}
                  onChange={(e) => { setCard((c) => ({ ...c, cvv: e.target.value })); resetPaymentState(); }}
                  className="px-3 py-2 text-sm rounded-card border border-line dark:border-ink-light/50 bg-transparent"
                />
                <input
                  placeholder="Name" value={card.name_on_card}
                  onChange={(e) => { setCard((c) => ({ ...c, name_on_card: e.target.value })); resetPaymentState(); }}
                  className="col-span-1 px-3 py-2 text-sm rounded-card border border-line dark:border-ink-light/50 bg-transparent"
                />
              </div>
              <p className="text-xs text-ink/40 dark:text-paper/40">
                Sandbox mode — no real charge is made. Try 4242 4242 4242 4242 for a successful
                test payment, or 4242 4242 4242 0002 to see a simulated decline.
              </p>
            </div>
          )}

          {paymentMethod === "UPI" && (
            <div className="space-y-2 border border-line dark:border-ink-light/40 rounded-card p-4">
              <input
                placeholder="yourname@bank" value={upiId}
                onChange={(e) => { setUpiId(e.target.value); resetPaymentState(); }}
                className="w-full px-3 py-2 text-sm rounded-card border border-line dark:border-ink-light/50 bg-transparent"
              />
              <p className="text-xs text-ink/40 dark:text-paper/40">
                Sandbox mode — any valid UPI ID works; one starting with fail@ simulates a decline.
              </p>
            </div>
          )}

          {paymentMethod === "Net Banking" && (
            <div className="space-y-2 border border-line dark:border-ink-light/40 rounded-card p-4">
              <select
                value={bank}
                onChange={(e) => { setBank(e.target.value); resetPaymentState(); }}
                className="w-full px-3 py-2 text-sm rounded-card border border-line dark:border-ink-light/50 bg-transparent"
              >
                <option value="">Select your bank</option>
                {BANKS.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
          )}

          {paymentError && (
            <p className="flex items-center gap-1.5 text-sm text-red-500"><AlertCircle size={14} /> {paymentError}</p>
          )}
          {confirmedPaymentId && paymentMethod !== "Cash on Delivery" && (
            <p className="flex items-center gap-1.5 text-sm text-teal"><ShieldCheck size={14} /> Payment verified — continue to review your order.</p>
          )}

          <div className="flex gap-3 mt-2">
            <button onClick={() => setStep(1)} className="text-sm text-ink/60 dark:text-paper/60">Back</button>
            {paymentMethod === "Cash on Delivery" || confirmedPaymentId ? (
              <button onClick={() => setStep(3)} className="bg-marigold text-ink rounded-card px-5 py-2.5 text-sm font-medium">
                Review Order
              </button>
            ) : (
              <button
                onClick={handlePayNow}
                disabled={paying || (paymentMethod === "Net Banking" && !bank)}
                className="bg-marigold text-ink rounded-card px-5 py-2.5 text-sm font-medium disabled:opacity-60"
              >
                {paying ? "Processing payment…" : `Pay ₹${summary.total.toLocaleString("en-IN")}`}
              </button>
            )}
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="max-w-md space-y-4">
          <div className="border border-line dark:border-ink-light/40 rounded-card p-4 text-sm">
            <p className="font-medium mb-1">Deliver to</p>
            <p className="text-ink/70 dark:text-paper/70">
              {address.full_name}, {address.line1}, {address.city}, {address.state} - {address.pincode} ({address.phone})
            </p>
          </div>
          <div className="border border-line dark:border-ink-light/40 rounded-card p-4 text-sm">
            <p className="font-medium mb-1">Payment Method</p>
            <p className="text-ink/70 dark:text-paper/70">
              {paymentMethod}
              {paymentMethod !== "Cash on Delivery" && confirmedPaymentId && (
                <span className="text-teal"> — payment verified</span>
              )}
            </p>
          </div>
          <div className="border border-line dark:border-ink-light/40 rounded-card p-4 text-sm space-y-1">
            <div className="flex justify-between"><span>Subtotal</span><span>₹{summary.subtotal.toLocaleString("en-IN")}</span></div>
            <div className="flex justify-between text-teal"><span>Discount</span><span>-₹{summary.discount.toLocaleString("en-IN")}</span></div>
            <div className="flex justify-between"><span>Delivery</span><span>{summary.delivery === 0 ? "Free" : `₹${summary.delivery}`}</span></div>
            <div className="flex justify-between font-semibold border-t border-line dark:border-ink-light/40 pt-1">
              <span>Total ({items.length} items)</span><span>₹{summary.total.toLocaleString("en-IN")}</span>
            </div>
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <div className="flex gap-3">
            <button onClick={() => setStep(2)} className="text-sm text-ink/60 dark:text-paper/60">Back</button>
            <button
              onClick={placeOrder}
              disabled={placing}
              className="bg-marigold text-ink rounded-card px-5 py-2.5 text-sm font-medium disabled:opacity-60"
            >
              {placing ? "Placing order…" : "Place Order"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
