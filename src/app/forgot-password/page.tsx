"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import {
  AUTH_BUTTON_CLASS,
  AUTH_ERROR_CLASS,
  AUTH_INPUT_CLASS,
  AUTH_LABEL_CLASS,
  AUTH_SUCCESS_CLASS,
  AuthShell,
} from "@/components/AuthBackdrop";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSentMessage(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error || "Could not send reset link.");
      } else {
        setSentMessage(
          json?.message ||
            "If an active account exists for that email, a password reset link has been sent."
        );
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Forgot your password?"
      subtitle="Enter your email to receive a 30-minute reset link"
    >
      {error && <div className={AUTH_ERROR_CLASS}>{error}</div>}

      {sentMessage && (
        <div className={AUTH_SUCCESS_CLASS}>
          <p className="flex items-center gap-1.5 font-semibold">
            <Mail className="w-3.5 h-3.5" /> Check your inbox
          </p>
          <p>{sentMessage}</p>
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className={AUTH_LABEL_CLASS}>Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className={AUTH_INPUT_CLASS}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className={AUTH_BUTTON_CLASS}
        >
          {loading ? "Sending reset link..." : "Send Reset Link"}
        </button>
      </form>

      <p className="text-xs text-center text-slate-300/80 pt-3 border-t border-white/10">
        Remembered your password?{" "}
        <Link href="/login" className="font-semibold text-indigo-300 hover:text-indigo-200 hover:underline">
          Back to Sign In
        </Link>
      </p>
    </AuthShell>
  );
}
