import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { UserPrefs } from "@/db/schema";
import type { L, Locale } from "@/engine/types";
import { getTranslationOverrides } from "@/services/admin";
import { getUserByToken, SESSION_COOKIE, type User } from "./auth";
import { dictionaries, makeT, pickL, type Dict, type TFunction } from "./i18n";
import { LOCALE_COOKIE, parseLocale, parsePrefs, PREFS_COOKIE } from "./prefs";

export interface Viewer {
  user: User | null;
  locale: Locale;
  prefs: UserPrefs;
  dict: Dict;
  t: TFunction;
  l: (value: L | null | undefined) => string;
}

/** Who is looking, in which language, with which display preferences. Resolved once per request. */
export const getViewer = cache(async (): Promise<Viewer> => {
  const jar = await cookies();
  let user: User | null = null;
  try {
    user = await getUserByToken(jar.get(SESSION_COOKIE)?.value);
  } catch (err) {
    console.error("[viewer] could not resolve session", err);
  }
  const locale = parseLocale(jar.get(LOCALE_COOKIE)?.value ?? user?.locale);
  const prefs = { ...(user?.prefs ?? {}), ...parsePrefs(jar.get(PREFS_COOKIE)?.value) };
  const overrides = await getTranslationOverrides();
  const dict = { ...dictionaries[locale], ...overrides[locale] };
  return { user, locale, prefs, dict, t: makeT(dict), l: (value) => pickL(value, locale) };
});

/** For pages that need a player. Sends visitors to the sign-in screen and brings them back afterwards. */
export async function requireViewer(returnTo: string): Promise<Viewer & { user: User }> {
  const viewer = await getViewer();
  if (!viewer.user) redirect(`/login?next=${encodeURIComponent(returnTo)}`);
  return viewer as Viewer & { user: User };
}

export async function requireStaff(returnTo: string, roles: User["role"][] = ["admin", "editor"]): Promise<Viewer & { user: User }> {
  const viewer = await requireViewer(returnTo);
  if (!roles.includes(viewer.user.role)) redirect("/?denied=1");
  return viewer;
}
