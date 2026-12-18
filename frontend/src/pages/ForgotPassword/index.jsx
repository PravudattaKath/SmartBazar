import { useState } from "react";
import { Link } from "react-router-dom";
import { MailCheck } from "lucide-react";
import { authService } from "../../services/authService";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await authService.forgotPassword(email);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    return (
      <div className="max-w-sm mx-auto px-4 py-16 text-center">
        <MailCheck className="mx-auto text-teal mb-4" size={40} />
        <h1 className="font-display font-bold text-xl mb-2">Check your email</h1>
        <p className="text-sm text-ink/60 dark:text-paper/60 mb-6">{result.message}</p>

        {result.dev_reset_url && (
          <div className="text-left border border-line dark:border-ink-light/40 rounded-card p-4 mb-6">
            <p className="text-xs text-ink/50 dark:text-paper/50 mb-2">{result.dev_note}</p>
            <Link to={result.dev_reset_url.replace(window.location.origin, "")} className="text-teal text-sm break-all hover:underline">
              {result.dev_reset_url}
            </Link>
          </div>
        )}

        <Link to="/login" className="text-sm text-teal font-medium hover:underline">Back to Login</Link>
      </div>
    );
  }

  return (
    <div className="max-w-sm mx-auto px-4 py-16">
      <h1 className="font-display font-bold text-2xl mb-2 text-center">Forgot Password</h1>
      <p className="text-sm text-ink/60 dark:text-paper/60 text-center mb-6">
        Enter your email and we'll send you a link to reset your password.
      </p>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="email" required placeholder="Email" value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-3 py-2.5 text-sm rounded-card border border-line dark:border-ink-light/50 bg-transparent"
        />
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button type="submit" disabled={loading} className="w-full bg-marigold text-ink rounded-card py-2.5 text-sm font-medium disabled:opacity-60">
          {loading ? "Sending…" : "Send Reset Link"}
        </button>
      </form>
      <p className="text-center text-sm mt-6">
        <Link to="/login" className="text-teal font-medium">Back to Login</Link>
      </p>
    </div>
  );
}
