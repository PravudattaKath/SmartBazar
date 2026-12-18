import { useEffect, useState } from "react";
import { adminOrderService } from "../services/adminService";
import { TableSkeleton } from "../../components/Loading";

const STATUSES = ["Pending", "Confirmed", "Shipped", "Out for Delivery", "Delivered", "Cancelled"];

const STATUS_COLORS = {
  Pending: "bg-yellow-100 text-yellow-700",
  Confirmed: "bg-blue-100 text-blue-700",
  Shipped: "bg-indigo-100 text-indigo-700",
  "Out for Delivery": "bg-purple-100 text-purple-700",
  Delivered: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-700",
};

export default function AdminOrders() {
  const [orders, setOrders] = useState(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total_pages: 1 });

  const load = () => {
    setOrders(null);
    adminOrderService.list({ status: statusFilter || undefined, page, page_size: 15 }).then((d) => {
      setOrders(d.orders);
      setPagination(d.pagination);
    });
  };

  useEffect(load, [statusFilter, page]);

  const updateStatus = async (order, status) => {
    await adminOrderService.updateStatus(order.id, status);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-display font-bold text-xl">Orders</h1>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="text-sm px-3 py-1.5 rounded-card border border-line dark:border-ink-light/50 bg-transparent"
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="rounded-card border border-line dark:border-ink-light/40 bg-white dark:bg-ink-light/10 overflow-x-auto">
        {!orders ? (
          <div className="p-5"><TableSkeleton /></div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-ink/50 dark:text-paper/50 border-b border-line dark:border-ink-light/30">
                <th className="px-4 py-3 font-medium">Order ID</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Items</th>
                <th className="px-4 py-3 font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Payment</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-b border-line dark:border-ink-light/20 last:border-0">
                  <td className="px-4 py-3 font-mono text-xs">#{o.id.slice(-8).toUpperCase()}</td>
                  <td className="px-4 py-3">{o.customer_name}</td>
                  <td className="px-4 py-3 text-ink/70 dark:text-paper/70 max-w-[220px] truncate">
                    {o.items.map((i) => i.name).join(", ")}
                  </td>
                  <td className="px-4 py-3">₹{o.total.toLocaleString("en-IN")}</td>
                  <td className="px-4 py-3 text-ink/60 dark:text-paper/60">{new Date(o.created_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3">{o.payment_method}</td>
                  <td className="px-4 py-3">
                    <select
                      value={o.status}
                      onChange={(e) => updateStatus(o, e.target.value)}
                      className={`text-xs px-2 py-1 rounded-full border-0 ${STATUS_COLORS[o.status] || ""}`}
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {pagination.total_pages > 1 && (
        <div className="flex justify-center gap-2 mt-4">
          {Array.from({ length: pagination.total_pages }, (_, i) => i + 1).map((p) => (
            <button
              key={p} onClick={() => setPage(p)}
              className={`w-8 h-8 rounded-card text-sm ${p === page ? "bg-ink text-paper" : "border border-line dark:border-ink-light/50"}`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
