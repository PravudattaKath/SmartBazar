export function ProductCardSkeleton() {
  return (
    <div className="rounded-card border border-line dark:border-ink-light/40 p-3">
      <div className="skeleton aspect-square mb-3" />
      <div className="skeleton h-3 w-3/4 mb-2" />
      <div className="skeleton h-3 w-1/2 mb-2" />
      <div className="skeleton h-4 w-1/3" />
    </div>
  );
}

export function ProductGridSkeleton({ count = 10 }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      {Array.from({ length: count }).map((_, i) => <ProductCardSkeleton key={i} />)}
    </div>
  );
}

export function TableSkeleton({ rows = 6 }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, i) => <div key={i} className="skeleton h-10 w-full" />)}
    </div>
  );
}

export function Spinner({ label = "Loading" }) {
  return (
    <div className="flex items-center gap-2 text-sm text-ink/60 dark:text-paper/60 py-6 justify-center">
      <span className="w-4 h-4 border-2 border-marigold border-t-transparent rounded-full animate-spin" />
      {label}
    </div>
  );
}
