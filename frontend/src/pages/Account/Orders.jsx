import { useEffect, useState } from "react";
import { orderService } from "../../services/orderService";
import { Spinner } from "../../components/Loading";

const STATUS_COLORS = {
  Pending: "bg-yellow-100 text-yellow-700",
  Confirmed: "bg-blue-100 text-blue-700",
  Shipped: "bg-indigo-100 text-indigo-700",
  "Out for Delivery": "bg-purple-100 text-purple-700",
  Delivered: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-700",
};

export default function Orders() {
  const [orders, setOrders] = useState(null);

  useEffect(() => {
    orderService.list().then((data) => setOrders(data.orders));
  }, []);

  if (!orders) return <Spinner label="Loading orders…" />;

  if (orders.length === 0) {
    return (
      <div>
        <h1 className="font-display font-bold text-xl mb-2">My Orders</h1>
        <p className="text-ink/50 dark:text-paper/50">You haven't placed any orders yet.</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display font-bold text-xl mb-4">My Orders</h1>
      <div className="space-y-3">
        {orders.map((o) => (
          <div key={o.id} className="border border-line dark:border-ink-light/40 rounded-card p-4">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium">Order #{o.id.slice(-8).toUpperCase()}</p>
                <p className="text-xs text-ink/50 dark:text-paper/50">{new Date(o.created_at).toLocaleDateString()} · {o.payment_method}</p>
              </div>
              <span className={`text-xs px-2 py-1 rounded-full ${STATUS_COLORS[o.status] || ""}`}>{o.status}</span>
            </div>
            <div className="mt-2 text-sm text-ink/70 dark:text-paper/70">
              {o.items.map((i) => i.name).join(", ")}
            </div>
            <p className="mt-2 text-sm font-medium">₹{o.total.toLocaleString("en-IN")}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
