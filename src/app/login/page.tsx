"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { CheckCircle2, Mail, Map as MapIcon, ShieldCheck } from "lucide-react";

function LoginForm() {
  const searchParams = useSearchParams();
  const resetSuccess = searchParams.get("reset") === "1";
  const suspendedError = searchParams.get("error") === "suspended";

  const [mode, setMode] = useState<"password" | "magic">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(
    suspendedError ? "Your account is suspended or inactive." : null
  );
  const [magicSent, setMagicSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMagicSent(false);
    setLoading(true);
    try {
      const normalizedEmail = email.trim().toLowerCase();
      if (mode === "magic") {
        const res = await signIn("nodemailer", {
          email: normalizedEmail,
          callbackUrl: "/",
          redirect: false,
        });
        setLoading(false);
        if (!res || res.error) {
          setError("Could not send magic link. Check your email or SMTP settings.");
          return;
        }
        setMagicSent(true);
        return;
      }

      const res = await signIn("credentials", {
        email: normalizedEmail,
        password,
        redirect: false,
      });
      if (!res || res.error || !res.ok) {
        setLoading(false);
        setError("Invalid email or password, or account suspended.");
        return;
      }
      // Full page load so SSR session, role badge, and Realtime client start fresh
      window.location.assign("/");
    } catch {
      setLoading(false);
      setError("Could not sign in right now. Please try again.");
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-950">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
            <MapIcon className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Sign in to DevPath</h1>
            <p className="text-xs text-slate-500">Continue your web development roadmap</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => {
              setMode("password");
              setError(null);
              setMagicSent(false);
            }}
            className={`py-1.5 rounded-lg text-xs font-semibold transition-colors ${mode === "password"
              ? "bg-white dark:bg-slate-900 shadow-xs text-slate-900 dark:text-white"
              : "text-slate-600 dark:text-slate-300"
              }`}
          >
            Password
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("magic");
              setError(null);
              setMagicSent(false);
            }}
            className={`py-1.5 rounded-lg text-xs font-semibold transition-colors ${mode === "magic"
              ? "bg-white dark:bg-slate-900 shadow-xs text-slate-900 dark:text-white"
              : "text-slate-600 dark:text-slate-300"
              }`}
          >
            Email Magic Link
          </button>
        </div>

        {resetSuccess && !error && (
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            Password updated. Sign in with your new password.
          </div>
        )}

        {magicSent && (
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3.5 py-3 text-xs font-medium text-emerald-700 dark:text-emerald-300 space-y-1">
            <p className="flex items-center gap-1.5 font-semibold">
              <Mail className="w-4 h-4 shrink-0" /> Magic sign-in link sent!
            </p>
            <p>Check your inbox ({email.trim().toLowerCase()}) and click the link to sign in.</p>
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          {mode === "password" && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold">Password</label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-indigo-600 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold"
          >
            {loading
              ? mode === "magic"
                ? "Sending magic link..."
                : "Signing in..."
              : mode === "magic"
                ? "Send Magic Link"
                : "Sign In"}
          </button>
        </form>

        <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-200 dark:border-slate-800">
          <span className="inline-flex items-center gap-1 text-emerald-600 font-medium">
            <ShieldCheck className="w-3.5 h-3.5" /> Auth.js v5 Protected
          </span>
          <Link href="/register" className="font-semibold text-indigo-600 hover:underline">
            Create an account →
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-950 text-sm text-slate-500">
          Loading sign in...
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
