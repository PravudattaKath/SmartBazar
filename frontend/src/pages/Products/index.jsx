import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ProductGrid from "../../components/ProductGrid";
import { productService, recommendationService } from "../../services/productService";

const SORT_OPTIONS = [
  { value: "relevance", label: "Relevance" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating", label: "Rating" },
  { value: "newest", label: "Newest" },
  { value: "popularity", label: "Best Selling" },
];

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [results, setResults] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total_pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [recommended, setRecommended] = useState([]);

  const q = searchParams.get("q") || "";
  const category = searchParams.get("category") || "";
  const group = searchParams.get("group") || "";
  const sort = searchParams.get("sort") || "relevance";
  const page = parseInt(searchParams.get("page") || "1", 10);

  const [filters, setFilters] = useState({ min_price: "", max_price: "", min_rating: "", min_discount: "", in_stock: false });

  useEffect(() => {
    setLoading(true);
    const params = { q, category, group, sort, page, page_size: 20 };
    Object.entries(filters).forEach(([k, v]) => { if (v) params[k] = v; });

    productService.list(params).then((data) => {
      setResults(data.results);
      setPagination(data.pagination);
      setLoading(false);
    });

    if (q) {
      recommendationService.get({ search_query: q }).then((r) => {
        setRecommended(r.data.recommended_for_search || []);
      });
    } else {
      setRecommended([]);
    }
  }, [q, category, group, sort, page, filters]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    setSearchParams(next);
  };

  const goToPage = (p) => {
    const next = new URLSearchParams(searchParams);
    next.set("page", p);
    setSearchParams(next);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="font-display font-bold text-xl mb-1">
        {q ? `Results for "${q}"` : group ? group.replace("-", " ") : category ? category.replace(/-/g, " ") : "All Products"}
      </h1>
      <p className="text-sm text-ink/50 dark:text-paper/50 mb-4">{pagination.total} products found</p>

      <div className="flex flex-col md:flex-row gap-6">
        <aside className="w-full md:w-56 shrink-0 space-y-5">
          <div>
            <h3 className="text-sm font-medium mb-2">Price Range</h3>
            <div className="flex gap-2">
              <input
                type="number" placeholder="Min" value={filters.min_price}
                onChange={(e) => setFilters((f) => ({ ...f, min_price: e.target.value }))}
                className="w-1/2 text-sm px-2 py-1.5 rounded-card border border-line dark:border-ink-light/50 bg-transparent"
              />
              <input
                type="number" placeholder="Max" value={filters.max_price}
                onChange={(e) => setFilters((f) => ({ ...f, max_price: e.target.value }))}
                className="w-1/2 text-sm px-2 py-1.5 rounded-card border border-line dark:border-ink-light/50 bg-transparent"
              />
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium mb-2">Minimum Rating</h3>
            <select
              value={filters.min_rating}
              onChange={(e) => setFilters((f) => ({ ...f, min_rating: e.target.value }))}
              className="w-full text-sm px-2 py-1.5 rounded-card border border-line dark:border-ink-light/50 bg-transparent"
            >
              <option value="">Any</option>
              {[4.5, 4, 3.5, 3].map((r) => <option key={r} value={r}>{r}+ stars</option>)}
            </select>
          </div>

          <div>
            <h3 className="text-sm font-medium mb-2">Minimum Discount</h3>
            <select
              value={filters.min_discount}
              onChange={(e) => setFilters((f) => ({ ...f, min_discount: e.target.value }))}
              className="w-full text-sm px-2 py-1.5 rounded-card border border-line dark:border-ink-light/50 bg-transparent"
            >
              <option value="">Any</option>
              {[10, 20, 30, 40, 50].map((d) => <option key={d} value={d}>{d}% or more</option>)}
            </select>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox" checked={filters.in_stock}
              onChange={(e) => setFilters((f) => ({ ...f, in_stock: e.target.checked }))}
            />
            In stock only
          </label>
        </aside>

        <div className="flex-1">
          <div className="flex justify-end mb-3">
            <select
              value={sort}
              onChange={(e) => updateParam("sort", e.target.value)}
              className="text-sm px-3 py-1.5 rounded-card border border-line dark:border-ink-light/50 bg-transparent"
            >
              {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>Sort: {o.label}</option>)}
            </select>
          </div>

          <ProductGrid products={results} loading={loading} />

          {pagination.total_pages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {Array.from({ length: pagination.total_pages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => goToPage(p)}
                  className={`w-8 h-8 rounded-card text-sm ${p === page ? "bg-ink text-paper" : "border border-line dark:border-ink-light/50"}`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}

          {q && recommended.length > 0 && (
            <div className="mt-10">
              <h2 className="font-display font-bold text-lg mb-3">Recommended For You</h2>
              <ProductGrid products={recommended} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
