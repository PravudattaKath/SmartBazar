import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import CategoryMenu from "./CategoryMenu";

const LINKS = [
  { label: "Best Sellers", to: "/products?sort=popularity" },
  { label: "Today's Deals", to: "/deals" },
  { label: "Electronics", to: "/products?group=electronics" },
  { label: "Home", to: "/products?group=home" },
  { label: "Books", to: "/products?group=books" },
  { label: "Games", to: "/products?group=games" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="relative bg-ink-light text-paper border-t border-white/10">
      <div className="max-w-7xl mx-auto flex items-center gap-6 px-4 py-2 text-sm overflow-x-auto">
        <button
          onClick={() => setMenuOpen((v) => !v)}
          onMouseEnter={() => setMenuOpen(true)}
          className="flex items-center gap-1 font-medium shrink-0"
        >
          Categories <ChevronDown size={14} />
        </button>
        {LINKS.map((l) => (
          <Link key={l.label} to={l.to} className="shrink-0 text-paper/85 hover:text-marigold">
            {l.label}
          </Link>
        ))}
      </div>
      {menuOpen && <div onMouseLeave={() => setMenuOpen(false)}><CategoryMenu onClose={() => setMenuOpen(false)} /></div>}
    </nav>
  );
}
