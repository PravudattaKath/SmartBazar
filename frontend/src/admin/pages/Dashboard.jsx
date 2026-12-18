import { useEffect, useState } from "react";
import { Users, Package, ClipboardList, IndianRupee, CalendarClock, AlertTriangle } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import StatCard from "../components/StatCard";
import { adminDashboardService, adminSalesService } from "../services/adminService";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [series, setSeries] = useState(null);

  useEffect(() => {
    adminDashboardService.stats().then((d) => setStats(d.stats));
    adminSalesService.get("30d").then((d) => setSeries(d.series));
  }, []);

  const chartData = series
    ? series.labels.map((label, i) => ({ date: label.slice(5), revenue: series.revenue[i] }))
    : [];

  return (
    <div>
      <h1 className="font-display font-bold text-xl mb-6">Dashboard</h1>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        <StatCard label="Total Users" value={stats ? stats.total_users.toLocaleString("en-IN") : "—"} icon={Users} />
        <StatCard label="Total Products" value={stats ? stats.total_products.toLocaleString("en-IN") : "—"} icon={Package} />
        <StatCard label="Total Orders" value={stats ? stats.total_orders.toLocaleString("en-IN") : "—"} icon={ClipboardList} />
        <StatCard label="Total Revenue" value={stats ? `₹${stats.total_revenue.toLocaleString("en-IN")}` : "—"} icon={IndianRupee} accent="text-teal" />
        <StatCard label="Today's Sales" value={stats ? `₹${stats.todays_sales.toLocaleString("en-IN")}` : "—"} icon={CalendarClock} accent="text-marigold-dark" />
        <StatCard label="Pending Orders" value={stats ? stats.pending_orders.toLocaleString("en-IN") : "—"} icon={AlertTriangle} accent="text-red-500" />
      </div>

      <div className="rounded-card border border-line dark:border-ink-light/40 bg-white dark:bg-ink-light/10 p-5">
        <h2 className="font-medium text-sm mb-4">Revenue — last 30 days</h2>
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
    </div>
  );
}
