"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import {
  AUTH_BUTTON_CLASS,
  AUTH_ERROR_CLASS,
  AUTH_INPUT_CLASS,
  AUTH_LABEL_CLASS,
  AUTH_SUCCESS_CLASS,
  AuthShell,
} from "@/components/AuthBackdrop";

function ResetPasswordForm() {
  const params = useSearchParams();
  const email = params.get("email") ?? "";
  const token = params.get("token") ?? "";
  const hasValidParams = Boolean(email && token);

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email || !token) {
      setError("Invalid password reset link. Please request a new one.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, token, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error || "Could not reset password.");
      } else {
        setDone(true);
        setTimeout(() => window.location.assign("/login?reset=1"), 1200);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Set a new password"
      subtitle={email ? `Resetting password for ${email}` : "Enter your new password"}
    >
      {error && <div className={AUTH_ERROR_CLASS}>{error}</div>}

      {!hasValidParams ? (
        <div className={`${AUTH_ERROR_CLASS} px-4 py-4 space-y-2`}>
          <p className="font-semibold">Invalid or incomplete reset link.</p>
          <p>Please request a fresh password reset email.</p>
          <Link
            href="/forgot-password"
            className="inline-block font-semibold underline hover:text-white"
          >
            Request Password Reset →
          </Link>
        </div>
      ) : done ? (
        <div className={`${AUTH_SUCCESS_CLASS} px-4 py-4 space-y-2`}>
          <p className="font-semibold flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> Password updated successfully
          </p>
          <p>Redirecting you to sign in...</p>
          <Link href="/login?reset=1" className="inline-block font-semibold underline hover:text-white">
            Go to Sign In →
          </Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className={AUTH_LABEL_CLASS}>New Password (min 8 chars)</label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className={AUTH_INPUT_CLASS}
            />
          </div>
          <div>
            <label className={AUTH_LABEL_CLASS}>Confirm New Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="••••••••"
              className={AUTH_INPUT_CLASS}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className={AUTH_BUTTON_CLASS}
          >
            {loading ? "Updating password..." : "Update Password"}
          </button>
        </form>
      )}

      <p className="text-xs text-center text-slate-300/80 pt-3 border-t border-white/10">
        Need a fresh link?{" "}
        <Link
          href="/forgot-password"
          className="font-semibold text-indigo-300 hover:text-indigo-200 hover:underline"
        >
          Request again
        </Link>
      </p>
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <AuthShell
          title="Set a new password"
          subtitle="Enter your new password"
        >
          <p className="text-sm text-slate-300/80 py-6 text-center">
            Loading reset form...
          </p>
        </AuthShell>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
