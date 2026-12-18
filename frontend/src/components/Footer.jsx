import { Link } from "react-router-dom";
import { Facebook, Instagram, Twitter, Linkedin, Youtube } from "lucide-react";

const COLUMNS = [
  {
    title: "Quick Links",
    links: [
      { label: "Home", to: "/" },
      { label: "Best Sellers", to: "/products?sort=popularity" },
      { label: "Today's Deals", to: "/deals" },
      { label: "Categories", to: "/products" },
      { label: "Customer Support", to: "/support" },
    ],
  },
  {
    title: "Customer Service",
    links: [
      { label: "Help Center", to: "/support" },
      { label: "Returns", to: "/support" },
      { label: "Order Tracking", to: "/account/orders" },
      { label: "Shipping Information", to: "/support" },
      { label: "Payment Information", to: "/support" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "My Account", to: "/account/profile" },
      { label: "My Orders", to: "/account/orders" },
      { label: "Wishlist", to: "/wishlist" },
      { label: "Cart", to: "/cart" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", to: "/support" },
      { label: "Terms & Conditions", to: "/support" },
      { label: "Refund Policy", to: "/support" },
      { label: "Cookie Policy", to: "/support" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="bg-ink text-paper mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-2 md:grid-cols-5 gap-8">
        <div className="col-span-2">
          <span className="font-display font-extrabold text-lg">
            SMART<span className="text-marigold">BAZAR</span>
          </span>
          <p className="mt-3 text-sm text-paper/70 max-w-xs">
            Your smart destination for fashion, electronics, home essentials, books, games and more.
          </p>
          <div className="flex gap-3 mt-4 text-paper/70">
            <Facebook size={18} /> <Instagram size={18} /> <Twitter size={18} /> <Linkedin size={18} /> <Youtube size={18} />
          </div>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h4 className="font-medium mb-3 text-sm">{col.title}</h4>
            <ul className="space-y-2">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="text-sm text-paper/70 hover:text-marigold">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-paper/50">
        © 2026 SMART BAZAR. All Rights Reserved.
      </div>
    </footer>
  );
}
