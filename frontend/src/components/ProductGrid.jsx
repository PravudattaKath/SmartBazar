import ProductCard from "./ProductCard";
import { ProductGridSkeleton } from "./Loading";

export default function ProductGrid({ products, loading, emptyMessage = "No products found." }) {
  if (loading) return <ProductGridSkeleton />;
  if (!products || products.length === 0) {
    return (
      <div className="py-12 text-center text-ink/50 dark:text-paper/50">
        <p>{emptyMessage}</p>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      {products.map((p) => <ProductCard key={p.id} product={p} />)}
    </div>
  );
}
