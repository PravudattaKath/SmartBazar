import { useEffect, useState } from "react";
import { recommendationService } from "../../services/productService";
import ProductGrid from "../../components/ProductGrid";

export default function Deals() {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    recommendationService.get().then((r) => {
      setDeals(r.data.best_deals_for_you || []);
      setLoading(false);
    });
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="font-display font-bold text-xl mb-1">Today's Deals</h1>
      <p className="text-sm text-ink/50 dark:text-paper/50 mb-6">Our biggest discounts, refreshed daily.</p>
      <ProductGrid products={deals} loading={loading} />
    </div>
  );
}
