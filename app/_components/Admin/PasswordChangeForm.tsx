"use client";

import { useState, useTransition } from "react";
import { changeAdminPassword } from "@/app/admin/site-config/actions";

export default function PasswordChangeForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("All fields are required.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    startTransition(async () => {
      const result = await changeAdminPassword({ currentPassword, newPassword });

      if (!result.success) {
        setError(result.error ?? "Unable to change password.");
        return;
      }

      setSuccess("Password updated successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-accent rounded-lg shadow p-6 border border-soft space-y-5">
      <div>
        <h2 className="text-sm font-semibold text-muted uppercase tracking-wide">Admin Password</h2>
        <p className="text-xs text-muted mt-1">Update the password for the currently signed-in admin account.</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-muted mb-1">Current password</label>
        <input
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className="w-full rounded-md border border-strong bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          autoComplete="current-password"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-muted mb-1">New password</label>
        <input
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="w-full rounded-md border border-strong bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          autoComplete="new-password"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-muted mb-1">Confirm new password</label>
        <input
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="w-full rounded-md border border-strong bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          autoComplete="new-password"
        />
      </div>

      {error && (
        <p className="text-sm text-danger bg-background border border-soft rounded px-3 py-2">{error}</p>
      )}

      {success && (
        <p className="text-sm text-green-800 bg-background border border-soft rounded px-3 py-2">{success}</p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="bg-secondary text-accent text-sm font-medium px-4 py-2 rounded-md hover:bg-primary disabled:opacity-60 transition-colors cursor-pointer"
      >
        {isPending ? "Updating..." : "Update Password"}
      </button>
    </form>
  );
}
