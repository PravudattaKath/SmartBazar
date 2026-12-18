import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { authService } from "../../services/authService";

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      await authService.resetPassword(token, password);
      setDone(true);
    } catch (err) {
      setError(err.response?.data?.message || "This reset link is invalid or has expired.");
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="max-w-sm mx-auto px-4 py-16 text-center">
        <CheckCircle2 className="mx-auto text-teal mb-4" size={40} />
        <h1 className="font-display font-bold text-xl mb-2">Password reset</h1>
        <p className="text-sm text-ink/60 dark:text-paper/60 mb-6">
          Your password has been updated. You can now log in with your new password.
        </p>
        <button
          onClick={() => navigate("/login")}
          className="bg-marigold text-ink rounded-card px-5 py-2.5 text-sm font-medium"
        >
          Go to Login
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-sm mx-auto px-4 py-16">
      <h1 className="font-display font-bold text-2xl mb-6 text-center">Reset Password</h1>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="password" required minLength={8} placeholder="New password (min 8 characters)"
          value={password} onChange={(e) => setPassword(e.target.value)}
          className="w-full px-3 py-2.5 text-sm rounded-card border border-line dark:border-ink-light/50 bg-transparent"
        />
        <input
          type="password" required minLength={8} placeholder="Confirm new password"
          value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
          className="w-full px-3 py-2.5 text-sm rounded-card border border-line dark:border-ink-light/50 bg-transparent"
        />
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button type="submit" disabled={loading} className="w-full bg-marigold text-ink rounded-card py-2.5 text-sm font-medium disabled:opacity-60">
          {loading ? "Resetting…" : "Reset Password"}
        </button>
      </form>
      <p className="text-center text-sm mt-6">
        <Link to="/login" className="text-teal font-medium">Back to Login</Link>
      </p>
    </div>
  );
}
