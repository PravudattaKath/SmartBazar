import Header from "./components/Header";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import AIChatbot from "./components/AIChatbot";
import AppRoutes from "./routes/AppRoutes";

export default function StorefrontApp() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <Navbar />
      <main className="flex-1">
        <AppRoutes />
      </main>
      <Footer />
      <AIChatbot />
    </div>
  );
}
