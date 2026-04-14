"use client";

import { useState } from "react";
import { useUser } from "@/components/UserProvider";

export default function LoginPage() {
  const { refresh } = useUser();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setErr(data.error || "Login failed");
      return;
    }
    await refresh();
    window.location.href = "/calendar";
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl border border-apricot/50 bg-white/80 p-8 shadow-block pixel-border backdrop-blur">
        <h1 className="text-center text-2xl font-bold text-ink">Star Shopu</h1>
        <p className="mt-1 text-center text-sm text-ink/60">
          Admins &amp; customers welcome
        </p>
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-ink/50">
              Username
            </label>
            <input
              className="mt-1 w-full rounded-xl border border-apricot/60 bg-cream px-3 py-2 text-ink outline-none ring-coral focus:ring-2"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-ink/50">
              Password
            </label>
            <input
              type="password"
              className="mt-1 w-full rounded-xl border border-apricot/60 bg-cream px-3 py-2 text-ink outline-none ring-coral focus:ring-2"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>
          {err && (
            <p className="text-sm text-red-600" role="alert">
              {err}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-coral py-2.5 text-sm font-bold text-white shadow-block-sm transition hover:brightness-105 disabled:opacity-60"
          >
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <p className="mt-4 text-center text-xs text-ink/45">
          Try <code className="rounded bg-peach px-1">customer</code> /{" "}
          <code className="rounded bg-peach px-1">customer</code> or{" "}
          <code className="rounded bg-peach px-1">admin</code> /{" "}
          <code className="rounded bg-peach px-1">admin</code>
        </p>
      </div>
    </div>
  );
}
