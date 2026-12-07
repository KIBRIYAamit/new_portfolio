"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface AdminLoginProps {
  configured: boolean;
}

export function AdminLogin({ configured }: AdminLoginProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;

    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = (await res.json()) as { success?: boolean; error?: string };

      if (!res.ok || !data.success) {
        setError(data.error || "Authentication failed.");
        return;
      }

      setPassword("");
      router.refresh();
    } catch {
      setError("Network error while verifying credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-on-background flex items-center justify-center p-6">
      <div className="w-full max-w-md glass-card rounded-2xl p-8 border border-primary/15 shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-primary/10 border border-primary/25 text-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]">lock</span>
          </div>
          <div>
            <h1 className="font-headline-md text-xl font-bold text-on-surface">
              Owner Access Only
            </h1>
            <p className="text-xs text-on-surface-variant">
              Sign in to manage projects and technologies
            </p>
          </div>
        </div>

        {!configured ? (
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-4 text-sm text-amber-600 dark:text-amber-300 space-y-2 mb-6">
            <p className="font-semibold">Admin password not configured</p>
            <p className="text-xs leading-relaxed">
              Add <code className="px-1.5 py-0.5 rounded bg-black/20">ADMIN_PASSWORD</code> to your{" "}
              <code className="px-1.5 py-0.5 rounded bg-black/20">.env</code> file and restart the server to unlock sign-in.
            </p>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-password" className="block text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-2">
              Admin Password
            </label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={!configured || submitting}
              required
              autoComplete="current-password"
              placeholder="Enter owner password"
              className="w-full bg-surface-container-lowest/60 border border-primary/15 rounded-xl px-4 py-3 text-on-surface focus:border-primary focus:outline-none transition-colors disabled:opacity-50"
            />
          </div>

          {error ? (
            <p className="text-xs font-medium text-red-500 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px]">error</span>
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={!configured || submitting}
            className="w-full py-3 px-4 rounded-xl bg-primary text-on-primary font-label-md font-semibold hover:bg-primary/90 transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">login</span>
            {submitting ? "Verifying..." : "Sign In"}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-outline-variant/20 text-center">
          <Link
            href="/"
            className="text-xs font-semibold text-on-surface-variant hover:text-primary transition-colors inline-flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-[14px]">arrow_back</span>
            Return to Portfolio
          </Link>
        </div>
      </div>
    </div>
  );
}
