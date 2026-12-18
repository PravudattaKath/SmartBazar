import { useEffect, useState } from "react";
import OfferSlider from "../../components/OfferSlider";
import Section from "../../components/Section";
import ProductGrid from "../../components/ProductGrid";
import { productService, recommendationService } from "../../services/productService";

const GROUPS = [
  { key: "electronics", label: "Electronics" },
  { key: "fashion-men", label: "Men's Fashion" },
  { key: "fashion-women", label: "Women's Fashion" },
  { key: "kids", label: "Kids" },
  { key: "home", label: "Home" },
  { key: "books", label: "Books" },
  { key: "games", label: "Games" },
];

export default function Home() {
  const [recommended, setRecommended] = useState([]);
  const [deals, setDeals] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [groupProducts, setGroupProducts] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const rec = await recommendationService.get();
        setRecommended(rec.data.recommended_for_you || []);
        setDeals(rec.data.best_deals_for_you || []);

        const sellers = await productService.list({ sort: "popularity", page_size: 10 });
        setBestSellers(sellers.results);

        const entries = await Promise.all(
          GROUPS.map(async (g) => {
            const data = await productService.list({ group: g.key, page_size: 60 });
            return [g.key, data.results];
          })
        );
        setGroupProducts(Object.fromEntries(entries));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div>
      <div className="max-w-7xl mx-auto px-4 pt-6">
        <OfferSlider />
      </div>

      <Section title="Today's Deals" viewAllTo="/deals">
        <ProductGrid products={deals} loading={loading} />
      </Section>

      <Section title="Best Sellers" viewAllTo="/products?sort=popularity">
        <ProductGrid products={bestSellers} loading={loading} />
      </Section>

      <Section title="Recommended For You">
        <ProductGrid products={recommended} loading={loading} />
      </Section>

      {GROUPS.map((g) => (
        <Section key={g.key} title={g.label} viewAllTo={`/products?group=${g.key}`}>
          <ProductGrid products={groupProducts[g.key]} loading={loading} />
        </Section>
      ))}
    </div>
  );
}
