import type { UserPrefs } from "@/db/schema";
import type { Locale } from "@/engine/types";
import { parseCookies } from "./http";

export const LOCALE_COOKIE = "likya_locale";
export const PREFS_COOKIE = "likya_prefs";
const YEAR = 60 * 60 * 24 * 365;

export function parseLocale(value: string | undefined | null): Locale {
  return value === "en" ? "en" : "tr";
}

export function parsePrefs(value: string | undefined | null): UserPrefs {
  if (!value) return {};
  try {
    const raw = JSON.parse(value) as Record<string, unknown>;
    return {
      reducedMotion: raw.reducedMotion === true,
      highContrast: raw.highContrast === true,
      textScale: raw.textScale === "large" || raw.textScale === "xlarge" ? raw.textScale : "normal",
      analyticsOptOut: raw.analyticsOptOut === true,
    };
  } catch {
    return {};
  }
}

export function requestLocale(req: Request): Locale {
  return parseLocale(parseCookies(req.headers.get("cookie"))[LOCALE_COOKIE]);
}

export function requestPrefs(req: Request): UserPrefs {
  return parsePrefs(parseCookies(req.headers.get("cookie"))[PREFS_COOKIE]);
}

/** Display preferences live in readable cookies so they also work for visitors without an account. */
export function preferenceCookies(locale: Locale, prefs: UserPrefs): string[] {
  const base = `Path=/; SameSite=Lax; Max-Age=${YEAR}`;
  return [`${LOCALE_COOKIE}=${locale}; ${base}`, `${PREFS_COOKIE}=${encodeURIComponent(JSON.stringify(prefs))}; ${base}`];
}
