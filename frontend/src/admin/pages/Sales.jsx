import { useEffect, useState } from "react";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid,
} from "recharts";
import { adminSalesService } from "../services/adminService";
import StatCard from "../components/StatCard";

const RANGES = [
  { key: "7d", label: "7 Days" },
  { key: "30d", label: "30 Days" },
  { key: "year", label: "This Year" },
];

const COLORS = ["#F2A93B", "#0F6B62", "#12203D", "#D68C1E", "#1D3159", "#12857A"];

export default function AdminSales() {
  const [range, setRange] = useState("30d");
  const [data, setData] = useState(null);

  useEffect(() => {
    adminSalesService.get(range).then(setData);
  }, [range]);

  const chartData = data
    ? data.series.labels.map((label, i) => ({
        date: range === "year" ? label : label.slice(5),
        revenue: data.series.revenue[i],
        orders: data.series.order_count[i],
      }))
    : [];

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-display font-bold text-xl">Sales Analytics</h1>
        <div className="flex gap-2">
          {RANGES.map((r) => (
            <button
              key={r.key}
              onClick={() => setRange(r.key)}
              className={`text-sm px-3 py-1.5 rounded-card ${range === r.key ? "bg-ink text-paper" : "border border-line dark:border-ink-light/50"}`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {data && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          <StatCard label="Total Sales" value={`₹${data.overview.total_sales.toLocaleString("en-IN")}`} accent="text-teal" />
          <StatCard label="Number of Orders" value={data.overview.number_of_orders.toLocaleString("en-IN")} />
          <StatCard label="Average Order Value" value={`₹${data.overview.average_order_value.toLocaleString("en-IN")}`} accent="text-marigold-dark" />
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-5 mb-6">
        <div className="rounded-card border border-line dark:border-ink-light/40 bg-white dark:bg-ink-light/10 p-5">
          <h2 className="font-medium text-sm mb-4">Revenue Trend</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4DED2" />
                <XAxis dataKey="date" fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip formatter={(v) => `₹${v.toLocaleString("en-IN")}`} />
                <Line type="monotone" dataKey="revenue" stroke="#F2A93B" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-card border border-line dark:border-ink-light/40 bg-white dark:bg-ink-light/10 p-5">
          <h2 className="font-medium text-sm mb-4">Orders Per Day</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4DED2" />
                <XAxis dataKey="date" fontSize={11} />
                <YAxis fontSize={11} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="orders" fill="#0F6B62" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <div className="rounded-card border border-line dark:border-ink-light/40 bg-white dark:bg-ink-light/10 p-5">
          <h2 className="font-medium text-sm mb-4">Revenue by Category</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data?.category_sales || []}
                  dataKey="revenue" nameKey="group" cx="50%" cy="50%" outerRadius={90}
                  label={(entry) => entry.group}
                >
                  {(data?.category_sales || []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => `₹${v.toLocaleString("en-IN")}`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-card border border-line dark:border-ink-light/40 bg-white dark:bg-ink-light/10 p-5">
          <h2 className="font-medium text-sm mb-4">Top Products</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.overview.best_selling_products || []} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4DED2" />
                <XAxis type="number" fontSize={11} />
                <YAxis type="category" dataKey="name" width={140} fontSize={10} tickFormatter={(v) => v.length > 18 ? v.slice(0, 18) + "…" : v} />
                <Tooltip />
                <Bar dataKey="units_sold" fill="#F2A93B" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
