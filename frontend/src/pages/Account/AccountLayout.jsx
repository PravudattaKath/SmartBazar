import { NavLink, Outlet } from "react-router-dom";

const LINKS = [
  { to: "/account/profile", label: "My Profile" },
  { to: "/account/orders", label: "My Orders" },
];

export default function AccountLayout() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8 flex flex-col md:flex-row gap-8">
      <aside className="w-full md:w-48 shrink-0 space-y-1">
        {LINKS.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            className={({ isActive }) =>
              `block px-3 py-2 rounded-card text-sm ${isActive ? "bg-ink text-paper" : "hover:bg-paper dark:hover:bg-ink-light/30"}`
            }
          >
            {l.label}
          </NavLink>
        ))}
      </aside>
      <div className="flex-1">
        <Outlet />
      </div>
    </div>
  );
}
