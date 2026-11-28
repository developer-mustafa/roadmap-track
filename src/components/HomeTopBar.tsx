"use client";

import React from "react";
import type { AppRole } from "@/types/next-auth";
import { ROLE_META } from "@/lib/role-info";
import { LanguageSwitcher, useLocale } from "@/lib/i18n/context";
import { formatMessage } from "@/lib/i18n/messages";
import { SignOutButton } from "@/components/SignOutButton";

/**
 * Bilingual signed-in top utility strip showing active account, role pill,
 * instant language switcher, and sign-out action.
 */
export function HomeTopBar({
  name,
  email,
  role,
}: {
  name: string | null | undefined;
  email: string | null | undefined;
  role: AppRole;
}) {
  const { msg } = useLocale();
  const roleMeta = ROLE_META[role] ?? ROLE_META.STUDENT;
  const localizedRole = msg.roles[role] ?? msg.roles.STUDENT;

  return (
    <div className="bg-slate-950 text-slate-200 text-xs border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="truncate">
            {msg.topBar.signedInAs}{" "}
            <strong className="text-white">{name || email}</strong>{" "}
            <span className="hidden sm:inline text-slate-400">({email})</span>
          </span>
          <span
            className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${roleMeta.badgeClass}`}
          >
            {localizedRole.label}
          </span>
        </div>
        <div className="shrink-0 flex items-center gap-3">
          <LanguageSwitcher variant="topbar" />
          <SignOutButton />
        </div>
      </div>
    </div>
  );
}

/**
 * Bilingual suspended account screen shown to deactivated users.
 */
export function SuspendedAccountCard({ email }: { email: string }) {
  const { msg } = useLocale();
  return (
    <main className="relative min-h-screen flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-950">
      <div className="fixed top-4 right-4">
        <LanguageSwitcher variant="app" />
      </div>
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-rose-200 dark:border-rose-800 shadow-xl p-6 sm:p-8 space-y-4 text-center">
        <h1 className="text-xl font-bold text-rose-600">
          {msg.topBar.accountSuspended}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {formatMessage(msg.topBar.accountSuspendedDesc, { email })}
        </p>
        <SignOutButton className="w-full py-2.5 px-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold" />
      </div>
    </main>
  );
}
