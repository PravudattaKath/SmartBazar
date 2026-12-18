import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { productService } from "../services/productService";

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const boxRef = useRef(null);

  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    const handle = setTimeout(async () => {
      try {
        const data = await productService.autocomplete(query.trim());
        setSuggestions(data.suggestions || []);
      } catch {
        setSuggestions([]);
      }
    }, 200);
    return () => clearTimeout(handle);
  }, [query]);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const goToSearch = (term) => {
    if (!term.trim()) return;
    setOpen(false);
    navigate(`/products?q=${encodeURIComponent(term.trim())}`);
  };

  return (
    <div ref={boxRef} className="relative flex-1 max-w-xl">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          goToSearch(query);
        }}
        className="flex items-center bg-white dark:bg-ink-light/30 border border-line dark:border-ink-light/50 rounded-card overflow-hidden"
      >
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search products, brands and categories"
          className="flex-1 px-4 py-2 text-sm bg-transparent outline-none text-ink900 dark:text-paper"
        />
        <button type="submit" className="px-3 py-2 bg-marigold text-ink" aria-label="Search">
          <Search size={16} />
        </button>
      </form>

      {open && suggestions.length > 0 && (
        <ul className="absolute z-30 mt-1 w-full bg-white dark:bg-ink-light border border-line dark:border-ink-light/50 rounded-card shadow-lg overflow-hidden">
          {suggestions.map((s) => (
            <li key={s}>
              <button
                onClick={() => goToSearch(s)}
                className="w-full text-left px-4 py-2 text-sm hover:bg-paper dark:hover:bg-ink/40"
              >
                {s}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
