import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { productService } from "../services/productService";

const GROUP_LABELS = {
  "fashion-men": "Men's Fashion",
  "fashion-women": "Women's Fashion",
  kids: "Kids",
  electronics: "Electronics",
  home: "Home",
  books: "Books",
  games: "Games",
};

export default function CategoryMenu({ onClose }) {
  const [tree, setTree] = useState({});

  useEffect(() => {
    productService.categories().then((data) => setTree(data.categories || {}));
  }, []);

  return (
    <div className="absolute left-0 right-0 top-full z-40 bg-white dark:bg-ink-light border-b border-line dark:border-ink-light/50 shadow-lg">
      <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 px-6 py-6">
        {Object.entries(tree).map(([group, items]) => (
          <div key={group}>
            <h4 className="font-display font-bold text-sm mb-2 text-ink dark:text-paper">
              {GROUP_LABELS[group] || group}
            </h4>
            <ul className="space-y-1">
              {items.slice(0, 8).map((c) => (
                <li key={c.slug}>
                  <Link
                    to={`/products?category=${c.slug}`}
                    onClick={onClose}
                    className="text-sm text-ink/70 dark:text-paper/70 hover:text-marigold-dark"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              to={`/products?group=${group}`}
              onClick={onClose}
              className="inline-block mt-2 text-xs font-medium text-teal"
            >
              View all
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
