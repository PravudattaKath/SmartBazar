import Header from "./components/Header";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import AIChatbot from "./components/AIChatbot";
import AppRoutes from "./routes/AppRoutes";
import { CATALOG_ONLY } from "./services/productService";
import { API_CONFIGURED } from "./services/api";

export default function StorefrontApp() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      {CATALOG_ONLY && !API_CONFIGURED && <div className="bg-amber-100 px-4 py-2 text-center text-sm text-amber-950">Catalog preview: product browsing and offers are available. Login, cart, checkout, and admin need the live store backend.</div>}
      <Navbar />
      <main className="flex-1">
        <AppRoutes />
      </main>
      <Footer />
      <AIChatbot />
    </div>
  );
}
