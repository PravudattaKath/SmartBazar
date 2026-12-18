import { useEffect, useState } from "react";
import { adminRecommendationService } from "../services/adminService";
import StatCard from "../components/StatCard";

function RankedList({ title, items, primaryKey, secondaryKey, secondaryLabel }) {
  return (
    <div className="rounded-card border border-line dark:border-ink-light/40 bg-white dark:bg-ink-light/10 p-5">
      <h2 className="font-medium text-sm mb-4">{title}</h2>
      {items.length === 0 ? (
        <p className="text-sm text-ink/50 dark:text-paper/50">Not enough data yet.</p>
      ) : (
        <ol className="space-y-2">
          {items.map((item, i) => (
            <li key={i} className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-marigold/20 text-marigold-dark text-xs font-semibold flex items-center justify-center">
                  {i + 1}
                </span>
                {item[primaryKey]}
              </span>
              <span className="text-ink/50 dark:text-paper/50">
                {item[secondaryKey]} {secondaryLabel}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export default function AdminRecommendations() {
  const [data, setData] = useState(null);

  useEffect(() => {
    adminRecommendationService.get().then((d) => setData(d.data));
  }, []);

  return (
    <div>
      <h1 className="font-display font-bold text-xl mb-1">Recommendation Analytics</h1>
      <p className="text-sm text-ink/50 dark:text-paper/50 mb-6">
        How the AI recommendation engine is performing across the catalog.
      </p>

      {data && (
        <div className="mb-6 max-w-xs">
          <StatCard
            label="Recommendation Click Rate"
            value={`${data.recommendation_click_rate_percent}%`}
            accent="text-teal"
          />
          <p className="text-xs text-ink/40 dark:text-paper/40 mt-2">
            Illustrative until per-impression click tracking is wired up — see README.
          </p>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-5">
        <RankedList
          title="Most Searched"
          items={data?.most_searched || []}
          primaryKey="query" secondaryKey="count" secondaryLabel="searches"
        />
        <RankedList
          title="Most Purchased"
          items={data?.most_purchased || []}
          primaryKey="name" secondaryKey="units_sold" secondaryLabel="sold"
        />
        <RankedList
          title="Popular Categories"
          items={data?.popular_categories || []}
          primaryKey="group" secondaryKey="revenue" secondaryLabel="₹ revenue"
        />
      </div>
    </div>
  );
}
