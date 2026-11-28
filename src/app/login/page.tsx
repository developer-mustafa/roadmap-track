"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { CheckCircle2, Mail, ShieldCheck } from "lucide-react";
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

function LoginForm() {
  const { msg } = useLocale();
  const searchParams = useSearchParams();
  const resetSuccess = searchParams.get("reset") === "1";
  const suspendedError = searchParams.get("error") === "suspended";

  const [mode, setMode] = useState<"password" | "magic">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorCode, setErrorCode] = useState<
    "suspended" | "magic" | "credentials" | "generic" | null
  >(suspendedError ? "suspended" : null);
  const [magicSent, setMagicSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const errorText =
    errorCode === "suspended"
      ? msg.auth.suspendedQueryError
      : errorCode === "magic"
      ? msg.auth.magicError
      : errorCode === "credentials"
      ? msg.auth.invalidCredentials
      : errorCode === "generic"
      ? msg.auth.genericSignInError
      : null;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorCode(null);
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
          setErrorCode("magic");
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
        setErrorCode("credentials");
        return;
      }
      // Full page load so SSR session, role badge, and Realtime client start fresh
      window.location.assign("/");
    } catch {
      setLoading(false);
      setErrorCode("generic");
    }
  }

  return (
    <AuthShell title={msg.auth.loginTitle} subtitle={msg.auth.loginSubtitle}>
      <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-white/[0.06] border border-white/10">
        <button
          type="button"
          onClick={() => {
            setMode("password");
            setErrorCode(null);
            setMagicSent(false);
          }}
          className={`py-1.5 rounded-lg text-xs font-semibold transition-all ${
            mode === "password"
              ? "bg-white/15 text-white shadow-sm ring-1 ring-white/15"
              : "text-slate-300/80 hover:text-white"
          }`}
        >
          {msg.auth.tabPassword}
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("magic");
            setErrorCode(null);
            setMagicSent(false);
          }}
          className={`py-1.5 rounded-lg text-xs font-semibold transition-all ${
            mode === "magic"
              ? "bg-white/15 text-white shadow-sm ring-1 ring-white/15"
              : "text-slate-300/80 hover:text-white"
          }`}
        >
          {msg.auth.tabMagic}
        </button>
      </div>

      {resetSuccess && !errorText && (
        <div
          className={`${AUTH_SUCCESS_CLASS} flex items-center gap-1.5 space-y-0 py-2.5`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {msg.auth.resetUpdatedNotice}
        </div>
      )}

      {magicSent && (
        <div className={AUTH_SUCCESS_CLASS}>
          <p className="flex items-center gap-1.5 font-semibold">
            <Mail className="w-4 h-4 shrink-0" /> {msg.auth.magicSentTitle}
          </p>
          <p>
            {formatMessage(msg.auth.magicSentBody, {
              email: email.trim().toLowerCase(),
            })}
          </p>
        </div>
      )}

      {errorText && <div className={AUTH_ERROR_CLASS}>{errorText}</div>}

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
        {mode === "password" && (
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-slate-200 tracking-wide">
                {msg.common.password}
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-indigo-300 hover:text-indigo-200 hover:underline"
              >
                {msg.auth.forgotPassword}
              </Link>
            </div>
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
        )}
        <button type="submit" disabled={loading} className={AUTH_BUTTON_CLASS}>
          {loading
            ? mode === "magic"
              ? msg.auth.sendingMagicLink
              : msg.auth.signingIn
            : mode === "magic"
            ? msg.auth.sendMagicLink
            : msg.auth.signIn}
        </button>
      </form>

      <div className="flex items-center justify-between text-xs text-slate-300/80 pt-3 border-t border-white/10">
        <span className="inline-flex items-center gap-1 text-emerald-300 font-medium">
          <ShieldCheck className="w-3.5 h-3.5" /> {msg.auth.protectedBadge}
        </span>
        <Link
          href="/register"
          className="font-semibold text-indigo-300 hover:text-indigo-200 hover:underline"
        >
          {msg.auth.createAccountLink}
        </Link>
      </div>
    </AuthShell>
  );
}

function LoginSuspenseFallback() {
  const { msg } = useLocale();
  return (
    <AuthShell title={msg.auth.loginTitle} subtitle={msg.auth.loginSubtitle}>
      <p className="text-sm text-slate-300/80 py-6 text-center">
        {msg.auth.loadingSignIn}
      </p>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginSuspenseFallback />}>
      <LoginForm />
    </Suspense>
  );
}
