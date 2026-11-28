"use client";

import React, { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import {
  AUTH_BUTTON_CLASS,
  AUTH_ERROR_CLASS,
  AUTH_INPUT_CLASS,
  AUTH_LABEL_CLASS,
  AuthShell,
} from "@/components/AuthBackdrop";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [learningGoal, setLearningGoal] = useState("Full-Stack Next.js Developer");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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
      setError(data.error || "Could not create account.");
      return;
    }

    const signInRes = await signIn("credentials", {
      email: email.trim().toLowerCase(),
      password,
      redirect: false,
    });
    setLoading(false);
    if (!signInRes || signInRes.error || !signInRes.ok) {
      setError("Account created, but automatic sign-in failed. Please sign in manually.");
      return;
    }
    window.location.assign("/");
  }

  return (
    <AuthShell
      title="Create your DevPath account"
      subtitle="Sync your roadmap progress in PostgreSQL"
    >
      {error && <div className={AUTH_ERROR_CLASS}>{error}</div>}

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className={AUTH_LABEL_CLASS}>Full Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Rivera"
            className={AUTH_INPUT_CLASS}
          />
        </div>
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
        <div>
          <label className={AUTH_LABEL_CLASS}>Password (min 8 chars)</label>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create a strong password"
            className={AUTH_INPUT_CLASS}
          />
        </div>
        <div>
          <label className={AUTH_LABEL_CLASS}>Learning Goal</label>
          <input
            type="text"
            value={learningGoal}
            onChange={(e) => setLearningGoal(e.target.value)}
            className={AUTH_INPUT_CLASS}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className={AUTH_BUTTON_CLASS}
        >
          {loading ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <p className="text-xs text-center text-slate-300/80 pt-3 border-t border-white/10">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-indigo-300 hover:text-indigo-200 hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
