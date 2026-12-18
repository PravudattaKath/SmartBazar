import { useState } from "react";
import { X } from "lucide-react";

const GROUPS = ["fashion-men", "fashion-women", "kids", "electronics", "home", "books", "games"];

const emptyForm = {
  name: "", brand: "", category_slug: "", category_name: "", group: "electronics",
  description: "", price: "", discount_percent: 0, stock: 0,
  images: "", colors: "", sizes: "", tags: "",
};

export default function ProductFormModal({ product, onClose, onSubmit }) {
  const [form, setForm] = useState(
    product
      ? {
          ...product,
          images: (product.images || []).join(", "),
          colors: (product.colors || []).join(", "),
          sizes: (product.sizes || []).join(", "),
          tags: (product.tags || []).join(", "),
        }
      : emptyForm
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        ...form,
        price: parseFloat(form.price),
        discount_percent: parseInt(form.discount_percent || 0, 10),
        stock: parseInt(form.stock || 0, 10),
        images: form.images.split(",").map((s) => s.trim()).filter(Boolean),
        colors: form.colors.split(",").map((s) => s.trim()).filter(Boolean),
        sizes: form.sizes.split(",").map((s) => s.trim()).filter(Boolean),
        tags: form.tags.split(",").map((s) => s.trim()).filter(Boolean),
      };
      await onSubmit(payload);
    } catch (err) {
      setError(err.response?.data?.message || "Could not save this product.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-ink-light w-full max-w-lg rounded-card shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-line dark:border-ink-light/40">
          <h2 className="font-display font-bold">{product ? "Edit Product" : "Add Product"}</h2>
          <button onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3 text-sm">
          <input required placeholder="Product name" value={form.name} onChange={set("name")} className="w-full px-3 py-2 rounded-card border border-line dark:border-ink-light/50 bg-transparent" />
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Brand" value={form.brand} onChange={set("brand")} className="px-3 py-2 rounded-card border border-line dark:border-ink-light/50 bg-transparent" />
            <select value={form.group} onChange={set("group")} className="px-3 py-2 rounded-card border border-line dark:border-ink-light/50 bg-transparent">
              {GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <input required placeholder="Category slug (e.g. electronics-laptops)" value={form.category_slug} onChange={set("category_slug")} className="w-full px-3 py-2 rounded-card border border-line dark:border-ink-light/50 bg-transparent" />
          <input placeholder="Category display name (e.g. Laptops)" value={form.category_name} onChange={set("category_name")} className="w-full px-3 py-2 rounded-card border border-line dark:border-ink-light/50 bg-transparent" />
          <textarea placeholder="Description" value={form.description} onChange={set("description")} rows={3} className="w-full px-3 py-2 rounded-card border border-line dark:border-ink-light/50 bg-transparent" />

          <div className="grid grid-cols-3 gap-3">
            <input required type="number" step="0.01" placeholder="MRP (INR ₹)" value={form.price} onChange={set("price")} className="px-3 py-2 rounded-card border border-line dark:border-ink-light/50 bg-transparent" />
            <input type="number" placeholder="Discount %" value={form.discount_percent} onChange={set("discount_percent")} className="px-3 py-2 rounded-card border border-line dark:border-ink-light/50 bg-transparent" />
            <input type="number" placeholder="Stock" value={form.stock} onChange={set("stock")} className="px-3 py-2 rounded-card border border-line dark:border-ink-light/50 bg-transparent" />
          </div>

          <input placeholder="Image URLs, comma separated" value={form.images} onChange={set("images")} className="w-full px-3 py-2 rounded-card border border-line dark:border-ink-light/50 bg-transparent" />
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Colors, comma separated" value={form.colors} onChange={set("colors")} className="px-3 py-2 rounded-card border border-line dark:border-ink-light/50 bg-transparent" />
            <input placeholder="Sizes, comma separated" value={form.sizes} onChange={set("sizes")} className="px-3 py-2 rounded-card border border-line dark:border-ink-light/50 bg-transparent" />
          </div>
          <input placeholder="Search tags, comma separated" value={form.tags} onChange={set("tags")} className="w-full px-3 py-2 rounded-card border border-line dark:border-ink-light/50 bg-transparent" />

          {error && <p className="text-red-500">{error}</p>}

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-ink/60 dark:text-paper/60">Cancel</button>
            <button type="submit" disabled={saving} className="bg-marigold text-ink rounded-card px-5 py-2 font-medium disabled:opacity-60">
              {saving ? "Saving…" : product ? "Save Changes" : "Add Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
