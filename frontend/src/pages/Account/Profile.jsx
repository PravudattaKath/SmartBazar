import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { authService } from "../../services/authService";

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({ full_name: user.full_name, phone_number: user.phone_number || "", address: user.address || "" });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [passwords, setPasswords] = useState({ current_password: "", new_password: "" });
  const [pwMessage, setPwMessage] = useState("");

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await authService.updateProfile(form);
      await refreshUser();
      setSaved(true);
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPwMessage("");
    try {
      await authService.changePassword(passwords);
      setPwMessage("Password updated successfully.");
      setPasswords({ current_password: "", new_password: "" });
    } catch (err) {
      setPwMessage(err.response?.data?.message || "Could not update password.");
    }
  };

  return (
    <div className="space-y-10 max-w-md">
      <div>
        <h1 className="font-display font-bold text-xl mb-4">My Profile</h1>
        <p className="text-sm text-ink/50 dark:text-paper/50 mb-4">{user.email}</p>
        <form onSubmit={saveProfile} className="space-y-3">
          <input value={form.full_name} onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))} placeholder="Full Name" className="w-full px-3 py-2 text-sm rounded-card border border-line dark:border-ink-light/50 bg-transparent" />
          <input value={form.phone_number} onChange={(e) => setForm((f) => ({ ...f, phone_number: e.target.value }))} placeholder="Phone" className="w-full px-3 py-2 text-sm rounded-card border border-line dark:border-ink-light/50 bg-transparent" />
          <input value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} placeholder="Address" className="w-full px-3 py-2 text-sm rounded-card border border-line dark:border-ink-light/50 bg-transparent" />
          <button type="submit" disabled={saving} className="bg-marigold text-ink rounded-card px-5 py-2.5 text-sm font-medium disabled:opacity-60">
            {saving ? "Saving…" : "Save Changes"}
          </button>
          {saved && <p className="text-sm text-teal">Profile updated.</p>}
        </form>
      </div>

      <div>
        <h2 className="font-medium text-sm mb-3">Change Password</h2>
        <form onSubmit={changePassword} className="space-y-3">
          <input type="password" required placeholder="Current Password" value={passwords.current_password} onChange={(e) => setPasswords((p) => ({ ...p, current_password: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-card border border-line dark:border-ink-light/50 bg-transparent" />
          <input type="password" required minLength={8} placeholder="New Password" value={passwords.new_password} onChange={(e) => setPasswords((p) => ({ ...p, new_password: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-card border border-line dark:border-ink-light/50 bg-transparent" />
          <button type="submit" className="border border-line dark:border-ink-light/50 rounded-card px-5 py-2.5 text-sm font-medium">
            Update Password
          </button>
          {pwMessage && <p className="text-sm text-teal">{pwMessage}</p>}
        </form>
      </div>
    </div>
  );
}
