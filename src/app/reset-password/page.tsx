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
import { useLocale } from "@/lib/i18n/context";
import { formatMessage } from "@/lib/i18n/messages";

function ResetPasswordForm() {
  const { msg } = useLocale();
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
      setError(msg.auth.invalidResetLinkTitle);
      return;
    }
    if (password.length < 8) {
      setError(msg.auth.passwordMinError);
      return;
    }
    if (password !== confirm) {
      setError(msg.auth.passwordMismatch);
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
        setError(json?.error || msg.auth.resetFailed);
      } else {
        setDone(true);
        setTimeout(() => window.location.assign("/login?reset=1"), 1200);
      }
    } catch {
      setError(msg.auth.networkError);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title={msg.auth.resetTitle}
      subtitle={
        email
          ? formatMessage(msg.auth.resetSubtitleFor, { email })
          : msg.auth.resetSubtitleDefault
      }
    >
      {error && <div className={AUTH_ERROR_CLASS}>{error}</div>}

      {!hasValidParams ? (
        <div className={`${AUTH_ERROR_CLASS} px-4 py-4 space-y-2`}>
          <p className="font-semibold">{msg.auth.invalidResetLinkTitle}</p>
          <p>{msg.auth.invalidResetLinkDesc}</p>
          <Link
            href="/forgot-password"
            className="inline-block font-semibold underline hover:text-white"
          >
            {msg.auth.requestPasswordReset}
          </Link>
        </div>
      ) : done ? (
        <div className={`${AUTH_SUCCESS_CLASS} px-4 py-4 space-y-2`}>
          <p className="font-semibold flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> {msg.auth.passwordUpdatedTitle}
          </p>
          <p>{msg.auth.redirectingToSignIn}</p>
          <Link
            href="/login?reset=1"
            className="inline-block font-semibold underline hover:text-white"
          >
            {msg.auth.goToSignIn}
          </Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className={AUTH_LABEL_CLASS}>
              {msg.auth.newPasswordLabel}
            </label>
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
            <label className={AUTH_LABEL_CLASS}>
              {msg.auth.confirmPasswordLabel}
            </label>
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
          <button type="submit" disabled={loading} className={AUTH_BUTTON_CLASS}>
            {loading ? msg.auth.updatingPassword : msg.auth.updatePasswordBtn}
          </button>
        </form>
      )}

      <p className="text-xs text-center text-slate-300/80 pt-3 border-t border-white/10">
        {msg.auth.needFreshLink}{" "}
        <Link
          href="/forgot-password"
          className="font-semibold text-indigo-300 hover:text-indigo-200 hover:underline"
        >
          {msg.auth.requestAgain}
        </Link>
      </p>
    </AuthShell>
  );
}

function ResetSuspenseFallback() {
  const { msg } = useLocale();
  return (
    <AuthShell
      title={msg.auth.resetTitle}
      subtitle={msg.auth.resetSubtitleDefault}
    >
      <p className="text-sm text-slate-300/80 py-6 text-center">
        {msg.auth.loadingResetForm}
      </p>
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<ResetSuspenseFallback />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
