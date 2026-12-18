import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MapPin, Sun, Moon, User, ShoppingCart, ChevronDown, Menu, X } from "lucide-react";
import SearchBar from "./SearchBar";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useTheme } from "../context/ThemeContext";
import { CATALOG_ONLY } from "../services/productService";

function useLocationLabel() {
  const [label, setLabel] = useState("Select your location");

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10`
          );
          const data = await res.json();
          const city = data?.address?.city || data?.address?.town || data?.address?.state_district || data?.address?.state;
          setLabel(city ? `Deliver to ${city}` : "Select your location");
        } catch {
          setLabel("Select your location");
        }
      },
      () => setLabel("Select your location"),
      { enableHighAccuracy: false, timeout: 5000 }
    );
  }, []);

  return label;
}

export default function Header() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const locationLabel = useLocationLabel();
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-ink text-paper">
      <div className="max-w-7xl mx-auto flex items-center gap-4 px-4 py-3">
        <button className="md:hidden" onClick={() => setMobileOpen((v) => !v)} aria-label="Menu">
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <Link to="/" className="flex items-center gap-1 shrink-0">
          <span className="font-display font-extrabold text-xl tracking-tight">
            SMART<span className="text-marigold">BAZAR</span>
          </span>
        </Link>

        <button className="hidden lg:flex items-center gap-1 text-xs text-paper/80 shrink-0" title={locationLabel}>
          <MapPin size={16} />
          <span className="max-w-[140px] truncate">{locationLabel}</span>
        </button>

        <div className="hidden md:block flex-1">
          <SearchBar />
        </div>

        <div className="flex items-center gap-4 ml-auto shrink-0">
          <button onClick={toggleTheme} aria-label="Toggle theme" className="hidden sm:block">
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {!CATALOG_ONLY && <div className="relative">
            <button
              onClick={() => setAccountOpen((v) => !v)}
              className="flex items-center gap-1 text-sm"
            >
              <User size={18} />
              <span className="hidden sm:inline">{user ? user.full_name.split(" ")[0] : "Login"}</span>
              <ChevronDown size={14} />
            </button>
            {accountOpen && (
              <div
                className="absolute right-0 mt-2 w-48 bg-white text-ink900 dark:bg-ink-light dark:text-paper rounded-card shadow-lg overflow-hidden"
                onMouseLeave={() => setAccountOpen(false)}
              >
                {user ? (
                  <>
                    <Link to="/account/profile" className="block px-4 py-2 text-sm hover:bg-paper dark:hover:bg-ink/40" onClick={() => setAccountOpen(false)}>My Profile</Link>
                    <Link to="/account/orders" className="block px-4 py-2 text-sm hover:bg-paper dark:hover:bg-ink/40" onClick={() => setAccountOpen(false)}>My Orders</Link>
                    <Link to="/cart" className="block px-4 py-2 text-sm hover:bg-paper dark:hover:bg-ink/40" onClick={() => setAccountOpen(false)}>My Cart</Link>
                    <Link to="/wishlist" className="block px-4 py-2 text-sm hover:bg-paper dark:hover:bg-ink/40" onClick={() => setAccountOpen(false)}>Wishlist</Link>
                    <Link to="/support" className="block px-4 py-2 text-sm hover:bg-paper dark:hover:bg-ink/40" onClick={() => setAccountOpen(false)}>Customer Support</Link>
                    <button
                      onClick={() => { logout(); setAccountOpen(false); navigate("/"); }}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-paper dark:hover:bg-ink/40"
                    >
                      Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="block px-4 py-2 text-sm hover:bg-paper dark:hover:bg-ink/40" onClick={() => setAccountOpen(false)}>Login</Link>
                    <Link to="/register" className="block px-4 py-2 text-sm hover:bg-paper dark:hover:bg-ink/40" onClick={() => setAccountOpen(false)}>Register</Link>
                  </>
                )}
              </div>
            )}
          </div>}

          {!CATALOG_ONLY && <Link to="/cart" className="relative" aria-label="Cart">
            <ShoppingCart size={20} />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-marigold text-ink text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>}
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden px-4 pb-3">
          <SearchBar />
        </div>
      )}
    </header>
  );
}
