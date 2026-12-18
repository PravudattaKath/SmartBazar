import { Routes, Route } from "react-router-dom";
import StorefrontApp from "./StorefrontApp";
import AdminApp from "./admin/AdminApp";

// Two entirely separate shells: the customer storefront (Header/Navbar/Footer/
// Chatbot) and the admin dashboard (its own sidebar/topbar layout, no
// storefront chrome, own auth). Splitting at the top keeps the two
// concerns from leaking into each other as either one grows.
export default function App() {
  return (
    <Routes>
      <Route path="/admin/*" element={<AdminApp />} />
      <Route path="/*" element={<StorefrontApp />} />
    </Routes>
  );
}
