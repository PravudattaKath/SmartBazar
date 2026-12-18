import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { orderService } from "../../services/orderService";
import { Spinner } from "../../components/Loading";

export default function OrderSuccess() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    orderService.detail(id).then((data) => setOrder(data.order));
  }, [id]);

  if (!order) return <Spinner label="Loading your order…" />;

  return (
    <div className="max-w-lg mx-auto px-4 py-16 text-center">
      <CheckCircle2 className="mx-auto text-teal mb-4" size={48} />
      <h1 className="font-display font-bold text-2xl mb-2">Order placed successfully!</h1>
      <p className="text-ink/60 dark:text-paper/60 mb-2">
        Order #{order.id.slice(-8).toUpperCase()} · Total ₹{order.total.toLocaleString("en-IN")}
      </p>
      {order.payment_reference?.transaction_id && (
        <p className="text-xs text-ink/40 dark:text-paper/40 mb-6 font-mono">
          Payment ref: {order.payment_reference.transaction_id}
        </p>
      )}
      {!order.payment_reference?.transaction_id && <div className="mb-6" />}
      <div className="flex gap-3 justify-center">
        <Link to="/account/orders" className="border border-line dark:border-ink-light/50 rounded-card px-5 py-2.5 text-sm">
          View Orders
        </Link>
        <Link to="/products" className="bg-marigold text-ink rounded-card px-5 py-2.5 text-sm font-medium">
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
