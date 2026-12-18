import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { adminUserService } from "../services/adminService";
import { TableSkeleton } from "../../components/Loading";

export default function AdminUsers() {
  const [users, setUsers] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total_pages: 1 });

  const load = () => {
    setUsers(null);
    adminUserService.list({ search, page, page_size: 15 }).then((d) => {
      setUsers(d.users);
      setPagination(d.pagination);
    });
  };

  useEffect(load, [search, page]);

  const toggleBlock = async (user) => {
    await adminUserService.update(user.id, { is_active: !user.is_active });
    load();
  };

  const remove = async (user) => {
    if (!confirm(`Delete ${user.full_name}? This cannot be undone.`)) return;
    await adminUserService.remove(user.id);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-display font-bold text-xl">Users</h1>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-card border border-line dark:border-ink-light/50 w-72">
          <Search size={14} className="text-ink/40 dark:text-paper/40" />
          <input
            placeholder="Search by name or email"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="flex-1 text-sm bg-transparent outline-none"
          />
        </div>
      </div>

      <div className="rounded-card border border-line dark:border-ink-light/40 bg-white dark:bg-ink-light/10 overflow-x-auto">
        {!users ? (
          <div className="p-5"><TableSkeleton /></div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-ink/50 dark:text-paper/50 border-b border-line dark:border-ink-light/30">
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Registered</th>
                <th className="px-4 py-3 font-medium">Orders</th>
                <th className="px-4 py-3 font-medium">Spending</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-line dark:border-ink-light/20 last:border-0">
                  <td className="px-4 py-3">{u.full_name}</td>
                  <td className="px-4 py-3 text-ink/70 dark:text-paper/70">{u.email}</td>
                  <td className="px-4 py-3 text-ink/60 dark:text-paper/60">{new Date(u.created_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3">{u.order_count}</td>
                  <td className="px-4 py-3">₹{u.total_spending.toLocaleString("en-IN")}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${u.is_active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                      {u.is_active ? "Active" : "Blocked"}
                    </span>
                  </td>
                  <td className="px-4 py-3 space-x-3">
                    <button onClick={() => toggleBlock(u)} className="text-teal text-xs font-medium hover:underline">
                      {u.is_active ? "Block" : "Unblock"}
                    </button>
                    <button onClick={() => remove(u)} className="text-red-500 text-xs font-medium hover:underline">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-ink/50 dark:text-paper/50">No users found.</td></tr>
              )}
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
