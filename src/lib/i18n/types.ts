export type Locale = "bn" | "en";

export const LOCALE_COOKIE_NAME = "devpath_locale";
export const LOCALE_STORAGE_KEY = "devpath_locale";
export const DEFAULT_LOCALE: Locale = "bn";

export function normalizeLocale(input: string | null | undefined): Locale {
  return input === "en" ? "en" : "bn";
}
