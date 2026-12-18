import { useEffect, useState } from "react";
import { Search, Plus, Pencil, Trash2 } from "lucide-react";
import { adminProductService } from "../services/adminService";
import ProductFormModal from "../components/ProductFormModal";
import { TableSkeleton } from "../../components/Loading";

export default function AdminProducts() {
  const [products, setProducts] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total_pages: 1 });
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const load = () => {
    setProducts(null);
    adminProductService.list({ search, page, page_size: 15 }).then((d) => {
      setProducts(d.products);
      setPagination(d.pagination);
    });
  };

  useEffect(load, [search, page]);

  const handleSubmit = async (payload) => {
    if (editing) await adminProductService.update(editing.id, payload);
    else await adminProductService.create(payload);
    setShowForm(false);
    setEditing(null);
    load();
  };

  const remove = async (p) => {
    if (!confirm(`Delete "${p.name}"?`)) return;
    await adminProductService.remove(p.id);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-display font-bold text-xl">Products</h1>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-card border border-line dark:border-ink-light/50 w-64">
            <Search size={14} className="text-ink/40 dark:text-paper/40" />
            <input
              placeholder="Search products"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="flex-1 text-sm bg-transparent outline-none"
            />
          </div>
          <button
            onClick={() => { setEditing(null); setShowForm(true); }}
            className="flex items-center gap-1.5 bg-marigold text-ink rounded-card px-4 py-2 text-sm font-medium"
          >
            <Plus size={15} /> Add Product
          </button>
        </div>
      </div>

      <div className="rounded-card border border-line dark:border-ink-light/40 bg-white dark:bg-ink-light/10 overflow-x-auto">
        {!products ? (
          <div className="p-5"><TableSkeleton /></div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-ink/50 dark:text-paper/50 border-b border-line dark:border-ink-light/30">
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Discount</th>
                <th className="px-4 py-3 font-medium">Stock</th>
                <th className="px-4 py-3 font-medium">Rating</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-b border-line dark:border-ink-light/20 last:border-0">
                  <td className="px-4 py-3 flex items-center gap-3">
                    <div className="w-9 h-9 rounded bg-line/40 dark:bg-ink/40 overflow-hidden shrink-0">
                      {p.images?.[0] && <img src={p.images[0]} alt="" className="w-full h-full object-cover" />}
                    </div>
                    <span className="line-clamp-1">{p.name}</span>
                  </td>
                  <td className="px-4 py-3 text-ink/70 dark:text-paper/70">{p.category_name}</td>
                  <td className="px-4 py-3">₹{p.price?.toLocaleString("en-IN")}</td>
                  <td className="px-4 py-3">{p.discount_percent}%</td>
                  <td className="px-4 py-3">
                    <span className={p.stock === 0 ? "text-red-500" : ""}>{p.stock}</span>
                  </td>
                  <td className="px-4 py-3">{p.rating}★</td>
                  <td className="px-4 py-3 space-x-3">
                    <button onClick={() => { setEditing(p); setShowForm(true); }} className="text-teal hover:underline inline-flex items-center gap-1 text-xs font-medium">
                      <Pencil size={12} /> Edit
                    </button>
                    <button onClick={() => remove(p)} className="text-red-500 hover:underline inline-flex items-center gap-1 text-xs font-medium">
                      <Trash2 size={12} /> Delete
                    </button>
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

      {showForm && (
        <ProductFormModal
          product={editing}
          onClose={() => { setShowForm(false); setEditing(null); }}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}
