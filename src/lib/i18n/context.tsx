"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Globe } from "lucide-react";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE_NAME,
  LOCALE_STORAGE_KEY,
  normalizeLocale,
  type Locale,
} from "./types";
import { getMessages, type AppMessages } from "./messages";

interface LocaleContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  msg: AppMessages;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

function persistLocale(next: Locale) {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, next);
  } catch {
    // ignore storage quota/privacy mode errors
  }
  if (typeof document !== "undefined") {
    document.cookie = `${LOCALE_COOKIE_NAME}=${next}; path=/; max-age=31536000; SameSite=Lax`;
    document.documentElement.lang = next;
  }
}

/**
 * Provides global Bengali / English localization state synced via cookie + localStorage.
 */
export function LocaleProvider({
  initialLocale = DEFAULT_LOCALE,
  children,
}: {
  initialLocale?: Locale;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(normalizeLocale(initialLocale));

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
      if (saved === "bn" || saved === "en") {
        setLocaleState(saved);
        persistLocale(saved);
        return;
      }
    } catch {
      // ignore
    }
    persistLocale(locale);
  }, []);

  const setLocale = useCallback((next: Locale) => {
    const normalized = normalizeLocale(next);
    setLocaleState(normalized);
    persistLocale(normalized);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => {
      const next: Locale = prev === "bn" ? "en" : "bn";
      persistLocale(next);
      return next;
    });
  }, []);

  const msg = getMessages(locale);

  return (
    <LocaleContext.Provider value={{ locale, setLocale, toggleLocale, msg }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    return {
      locale: DEFAULT_LOCALE,
      setLocale: () => {},
      toggleLocale: () => {},
      msg: getMessages(DEFAULT_LOCALE),
    };
  }
  return ctx;
}

/**
 * Clean, one-click Bengali / English segmented pill switcher.
 */
export function LanguageSwitcher({
  variant = "app",
}: {
  variant?: "app" | "auth" | "topbar";
}) {
  const { locale, setLocale } = useLocale();

  const wrapperClass =
    variant === "auth"
      ? "inline-flex items-center gap-1 p-1 rounded-full bg-slate-950/75 backdrop-blur-xl border border-white/15 shadow-lg text-xs"
      : variant === "topbar"
      ? "inline-flex items-center gap-0.5 p-0.5 rounded-full bg-slate-800/90 border border-slate-700 text-[11px]"
      : "inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs";

  const activeClass =
    variant === "auth" || variant === "topbar"
      ? "bg-indigo-500 text-white shadow-sm"
      : "bg-indigo-600 text-white shadow-xs";

  const inactiveClass =
    variant === "auth" || variant === "topbar"
      ? "text-slate-300 hover:text-white"
      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white";

  return (
    <div
      className={wrapperClass}
      role="group"
      aria-label="Language switcher (Bengali / English)"
    >
      <span
        className={`pl-1.5 pr-1 flex items-center ${
          variant === "auth" || variant === "topbar"
            ? "text-indigo-300"
            : "text-indigo-600 dark:text-indigo-400"
        }`}
      >
        <Globe className="w-3.5 h-3.5" />
      </span>
      <button
        type="button"
        onClick={() => setLocale("bn")}
        className={`px-2 py-1 rounded-md font-semibold transition-colors whitespace-nowrap ${
          variant === "auth" || variant === "topbar" ? "rounded-full" : ""
        } ${locale === "bn" ? activeClass : inactiveClass}`}
      >
        বাংলা
      </button>
      <button
        type="button"
        onClick={() => setLocale("en")}
        className={`px-2 py-1 rounded-md font-semibold transition-colors whitespace-nowrap ${
          variant === "auth" || variant === "topbar" ? "rounded-full" : ""
        } ${locale === "en" ? activeClass : inactiveClass}`}
      >
        EN
      </button>
    </div>
  );
}
