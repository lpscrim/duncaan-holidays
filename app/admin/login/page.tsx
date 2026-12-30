"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [stage, setStage] = useState<"password" | "otp">("password");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const describe = (status: number, data: { error?: string }) => {
    if (status === 429 || data.error === "too_many_attempts")
      return "Too many failed attempts. Please try again in 15 minutes.";
    if (data.error === "send_failed")
      return "We couldn't send your code. Please try again in a moment.";
    if (status === 401 || data.error === "invalid_credentials")
      return "Invalid email or password.";
    return data.error || "Something went wrong. Please try again.";
  };

  // After the code is confirmed (admin_2fa cookie set), NextAuth accepts the password.
  const finishSignIn = async () => {
    const result = await signIn("credentials", { email, password, redirect: false });
    if (result?.error) {
      setError("Invalid email or password.");
      return;
    }
    router.push("/admin");
    router.refresh();
  };

  const post = async (action: "start" | "verify") => {
    const res = await fetch("/api/admin/otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, action, ...(action === "verify" ? { code } : {}) }),
    });
    const data = await res.json().catch(() => ({}));
    return { status: res.status, ok: res.ok, data };
  };

  const handlePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { status, ok, data } = await post("start");
      if (!ok) { setError(describe(status, data)); return; }
      if (data.ready) { await finishSignIn(); return; }
      setStage("otp"); // a code has been emailed
    } finally {
      setLoading(false);
    }
  };

  const handleCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { ok, status, data } = await post("verify");
      if (!ok) { setError(describe(status, data)); return; }
      await finishSignIn();
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    setLoading(true);
    setError("");
    try {
      const { ok, status, data } = await post("start");
      if (!ok) setError(describe(status, data));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-controls min-h-screen bg-surface-soft flex items-center justify-center px-4">
      <div className="bg-accent w-full max-w-sm rounded-xl shadow-lg border border-soft p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-strong">
            {stage === "password" ? "Admin Login" : "Check your email"}
          </h1>
          <p className="text-muted text-sm mt-1">
            {stage === "password"
              ? "Sign in to manage your property"
              : "Enter the 6-digit code we just emailed you"}
          </p>
        </div>

        {stage === "password" ? (
          <form onSubmit={handlePassword} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-muted mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="w-full rounded-md border border-strong bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-muted mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="w-full rounded-md border border-strong bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            {error && (
              <p className="text-button text-sm bg-surface-soft border border-soft rounded px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-foreground text-accent font-medium text-sm py-2.5 rounded-md hover:bg-foreground/80 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {loading ? "Checking..." : "Continue"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleCode} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-muted mb-1">Code</label>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="\d{6}"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                required
                autoFocus
                className="w-full rounded-md border border-strong bg-background px-3 py-2 text-lg tracking-[0.4em] text-center focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            {error && (
              <p className="text-button text-sm bg-surface-soft border border-soft rounded px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-foreground text-accent font-medium text-sm py-2.5 rounded-md hover:bg-foreground/80 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {loading ? "Verifying..." : "Verify & sign in"}
            </button>

            <div className="flex items-center justify-between text-sm">
              <button
                type="button"
                onClick={() => { setStage("password"); setCode(""); setError(""); }}
                className="text-muted hover:text-strong transition-colors"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={resend}
                disabled={loading}
                className="text-muted hover:text-strong transition-colors disabled:opacity-60"
              >
                Resend code
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
