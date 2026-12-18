import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAdminAuth } from "../context/AdminAuthContext";

export default function AdminLogin() {
  const { login } = useAdminAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(username, password);
      navigate("/admin/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid admin credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-ink px-4">
      <div className="w-full max-w-sm bg-white dark:bg-ink-light rounded-card p-8 shadow-xl">
        <div className="text-center mb-6">
          <span className="font-display font-extrabold text-xl text-ink dark:text-paper">
            SMART<span className="text-marigold">BAZAR</span>
          </span>
          <p className="text-xs text-ink/50 dark:text-paper/50 mt-1">Admin Console</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            required placeholder="Username" value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full px-3 py-2.5 text-sm rounded-card border border-line dark:border-ink-light/50 bg-transparent"
          />
          <input
            required type="password" placeholder="Password" value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2.5 text-sm rounded-card border border-line dark:border-ink-light/50 bg-transparent"
          />
          {error && <p className="text-sm text-red-500">{error}</p>}
          <button
            type="submit" disabled={loading}
            className="w-full bg-marigold text-ink rounded-card py-2.5 text-sm font-medium disabled:opacity-60"
          >
            {loading ? "Signing in…" : "Admin Login"}
          </button>
        </form>

      </div>
    </div>
  );
}
