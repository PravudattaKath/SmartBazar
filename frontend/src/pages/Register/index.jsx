import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const initialForm = { full_name: "", email: "", phone_number: "", address: "", password: "", confirm_password: "" };

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(form);
      navigate("/");
    } catch (err) {
      const message = err.response?.data?.errors
        ? Object.values(err.response.data.errors).flat().join(" ")
        : err.message || "Registration failed. Please check your details.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto px-4 py-16">
      <h1 className="font-display font-bold text-2xl mb-6 text-center">Create your account</h1>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input required placeholder="Full Name" value={form.full_name} onChange={update("full_name")} className="w-full px-3 py-2.5 text-sm rounded-card border border-line dark:border-ink-light/50 bg-transparent" />
        <input required type="email" placeholder="Email" value={form.email} onChange={update("email")} className="w-full px-3 py-2.5 text-sm rounded-card border border-line dark:border-ink-light/50 bg-transparent" />
        <input placeholder="Phone Number" value={form.phone_number} onChange={update("phone_number")} className="w-full px-3 py-2.5 text-sm rounded-card border border-line dark:border-ink-light/50 bg-transparent" />
        <input placeholder="Address" value={form.address} onChange={update("address")} className="w-full px-3 py-2.5 text-sm rounded-card border border-line dark:border-ink-light/50 bg-transparent" />
        <input required type="password" placeholder="Password (min 8 characters)" value={form.password} onChange={update("password")} className="w-full px-3 py-2.5 text-sm rounded-card border border-line dark:border-ink-light/50 bg-transparent" />
        <input required type="password" placeholder="Confirm Password" value={form.confirm_password} onChange={update("confirm_password")} className="w-full px-3 py-2.5 text-sm rounded-card border border-line dark:border-ink-light/50 bg-transparent" />
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button type="submit" disabled={loading} className="w-full bg-marigold text-ink rounded-card py-2.5 text-sm font-medium disabled:opacity-60">
          {loading ? "Creating account…" : "Register"}
        </button>
      </form>
      <p className="text-center text-sm mt-6">
        Already have an account? <Link to="/login" className="text-teal font-medium">Login</Link>
      </p>
    </div>
  );
}
