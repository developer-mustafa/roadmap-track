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
import { useLocale } from "@/lib/i18n/context";

export default function ForgotPasswordPage() {
  const { msg } = useLocale();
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
        setError(json?.error || msg.auth.forgotError);
      } else {
        setSentMessage(json?.message || msg.auth.forgotDefaultSent);
      }
    } catch {
      setError(msg.auth.networkError);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title={msg.auth.forgotTitle}
      subtitle={msg.auth.forgotSubtitle}
    >
      {error && <div className={AUTH_ERROR_CLASS}>{error}</div>}

      {sentMessage && (
        <div className={AUTH_SUCCESS_CLASS}>
          <p className="flex items-center gap-1.5 font-semibold">
            <Mail className="w-3.5 h-3.5" /> {msg.auth.checkInbox}
          </p>
          <p>{sentMessage}</p>
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className={AUTH_LABEL_CLASS}>{msg.common.email}</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={msg.auth.emailPlaceholder}
            className={AUTH_INPUT_CLASS}
          />
        </div>
        <button type="submit" disabled={loading} className={AUTH_BUTTON_CLASS}>
          {loading ? msg.auth.sendingResetLink : msg.auth.sendResetLink}
        </button>
      </form>

      <p className="text-xs text-center text-slate-300/80 pt-3 border-t border-white/10">
        {msg.auth.rememberedPassword}{" "}
        <Link
          href="/login"
          className="font-semibold text-indigo-300 hover:text-indigo-200 hover:underline"
        >
          {msg.auth.backToSignIn}
        </Link>
      </p>
    </AuthShell>
  );
}
