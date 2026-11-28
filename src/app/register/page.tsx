"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import {
  AUTH_BUTTON_CLASS,
  AUTH_ERROR_CLASS,
  AUTH_INPUT_CLASS,
  AUTH_LABEL_CLASS,
  AuthShell,
} from "@/components/AuthBackdrop";
import { useLocale } from "@/lib/i18n/context";

export default function RegisterPage() {
  const { locale, msg } = useLocale();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [learningGoal, setLearningGoal] = useState<string>(msg.auth.defaultGoal);
  const [goalEdited, setGoalEdited] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!goalEdited) {
      setLearningGoal(msg.auth.defaultGoal);
    }
  }, [locale, goalEdited, msg.auth.defaultGoal]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, learningGoal }),
    });
    const data = await res.json();
    if (!res.ok) {
      setLoading(false);
      setError(data.error || msg.auth.registerError);
      return;
    }

    const signInRes = await signIn("credentials", {
      email: email.trim().toLowerCase(),
      password,
      redirect: false,
    });
    setLoading(false);
    if (!signInRes || signInRes.error || !signInRes.ok) {
      setError(msg.auth.autoLoginFailed);
      return;
    }
    window.location.assign("/");
  }

  return (
    <AuthShell
      title={msg.auth.registerTitle}
      subtitle={msg.auth.registerSubtitle}
    >
      {error && <div className={AUTH_ERROR_CLASS}>{error}</div>}

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className={AUTH_LABEL_CLASS}>{msg.auth.fullName}</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={msg.auth.namePlaceholder}
            className={AUTH_INPUT_CLASS}
          />
        </div>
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
        <div>
          <label className={AUTH_LABEL_CLASS}>{msg.auth.passwordMinLabel}</label>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={msg.auth.passwordPlaceholder}
            className={AUTH_INPUT_CLASS}
          />
        </div>
        <div>
          <label className={AUTH_LABEL_CLASS}>{msg.auth.learningGoal}</label>
          <input
            type="text"
            value={learningGoal}
            onChange={(e) => {
              setGoalEdited(true);
              setLearningGoal(e.target.value);
            }}
            className={AUTH_INPUT_CLASS}
          />
        </div>
        <button type="submit" disabled={loading} className={AUTH_BUTTON_CLASS}>
          {loading ? msg.auth.creatingAccount : msg.auth.createAccountBtn}
        </button>
      </form>

      <p className="text-xs text-center text-slate-300/80 pt-3 border-t border-white/10">
        {msg.auth.alreadyHaveAccount}{" "}
        <Link
          href="/login"
          className="font-semibold text-indigo-300 hover:text-indigo-200 hover:underline"
        >
          {msg.auth.signInLink}
        </Link>
      </p>
    </AuthShell>
  );
}
