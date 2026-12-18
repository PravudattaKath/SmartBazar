import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Users, Package, Tags, ClipboardList, UserCircle2,
  TrendingUp, BarChart3, Sparkles, LifeBuoy, Settings, LogOut, Search, Bell, Sun, Moon,
} from "lucide-react";
import { useAdminAuth } from "../context/AdminAuthContext";
import { useTheme } from "../../context/ThemeContext";

const NAV_ITEMS = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/orders", label: "Orders", icon: ClipboardList },
  { to: "/admin/sales", label: "Sales", icon: TrendingUp },
  { to: "/admin/recommendations", label: "Recommendations", icon: Sparkles },
];

export default function AdminLayout() {
  const { adminUser, logout } = useAdminAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex bg-paper dark:bg-ink-dark text-ink900 dark:text-paper">
      <aside className="w-60 shrink-0 bg-ink text-paper flex flex-col">
        <div className="px-5 py-5 border-b border-white/10">
          <span className="font-display font-extrabold text-lg">
            SMART<span className="text-marigold">BAZAR</span>
          </span>
          <p className="text-xs text-paper/50 mt-0.5">Admin Console</p>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-card text-sm transition ${
                  isActive ? "bg-marigold text-ink font-medium" : "text-paper/80 hover:bg-white/10"
                }`
              }
            >
              <Icon size={16} /> {label}
            </NavLink>
          ))}

          <div className="pt-3 mt-3 border-t border-white/10 space-y-1">
            <button className="w-full flex items-center gap-2.5 px-3 py-2 rounded-card text-sm text-paper/60 cursor-not-allowed" title="Coming soon">
              <Tags size={16} /> Categories
            </button>
            <button className="w-full flex items-center gap-2.5 px-3 py-2 rounded-card text-sm text-paper/60 cursor-not-allowed" title="Coming soon">
              <UserCircle2 size={16} /> Customers
            </button>
            <button className="w-full flex items-center gap-2.5 px-3 py-2 rounded-card text-sm text-paper/60 cursor-not-allowed" title="Coming soon">
              <BarChart3 size={16} /> Analytics
            </button>
            <button className="w-full flex items-center gap-2.5 px-3 py-2 rounded-card text-sm text-paper/60 cursor-not-allowed" title="Coming soon">
              <LifeBuoy size={16} /> Support
            </button>
            <button className="w-full flex items-center gap-2.5 px-3 py-2 rounded-card text-sm text-paper/60 cursor-not-allowed" title="Coming soon">
              <Settings size={16} /> Settings
            </button>
          </div>
        </nav>

        <div className="px-3 py-4 border-t border-white/10">
          <button
            onClick={() => { logout(); navigate("/admin/login"); }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-card text-sm text-paper/80 hover:bg-white/10"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center gap-4 px-6 py-3 border-b border-line dark:border-ink-light/40 bg-white dark:bg-ink-light/10">
          <div className="flex items-center gap-2 flex-1 max-w-sm px-3 py-1.5 rounded-card border border-line dark:border-ink-light/50">
            <Search size={15} className="text-ink/40 dark:text-paper/40" />
            <input placeholder="Search…" className="flex-1 text-sm bg-transparent outline-none" />
          </div>
          <button onClick={toggleTheme} aria-label="Toggle theme">
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button aria-label="Notifications" className="relative">
            <Bell size={18} />
          </button>
          <div className="flex items-center gap-2 pl-3 border-l border-line dark:border-ink-light/40">
            <div className="w-8 h-8 rounded-full bg-marigold text-ink flex items-center justify-center text-xs font-bold">
              {adminUser?.full_name?.[0] || "A"}
            </div>
            <span className="text-sm font-medium hidden sm:inline">{adminUser?.full_name}</span>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
