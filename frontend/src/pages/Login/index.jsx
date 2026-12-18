import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate(location.state?.from?.pathname || "/");
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto px-4 py-16">
      <h1 className="font-display font-bold text-2xl mb-6 text-center">Login to SMART BAZAR</h1>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="email" required placeholder="Email" value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-3 py-2.5 text-sm rounded-card border border-line dark:border-ink-light/50 bg-transparent"
        />
        <input
          type="password" required placeholder="Password" value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-3 py-2.5 text-sm rounded-card border border-line dark:border-ink-light/50 bg-transparent"
        />
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button type="submit" disabled={loading} className="w-full bg-marigold text-ink rounded-card py-2.5 text-sm font-medium disabled:opacity-60">
          {loading ? "Logging in…" : "Login"}
        </button>
        <button type="button" onClick={() => navigate("/forgot-password")} className="w-full text-xs text-ink/50 dark:text-paper/50 hover:underline">
          Forgot Password
        </button>
      </form>
      <p className="text-center text-sm mt-6">
        Don't have an account? <Link to="/register" className="text-teal font-medium">Register</Link>
      </p>
    </div>
  );
}
