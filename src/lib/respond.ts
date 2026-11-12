import { sessionCookieHeader, toPublicUser, type User } from "./auth";
import { json } from "./http";
import { preferenceCookies } from "./prefs";

/** JSON response that also signs the user in and syncs their display preferences to cookies. */
export function signedIn(user: User, token: string | null, status = 200): Response {
  const res = json({ user: toPublicUser(user) }, { status });
  if (token) res.headers.append("Set-Cookie", sessionCookieHeader(token));
  for (const c of preferenceCookies(user.locale, user.prefs ?? {})) res.headers.append("Set-Cookie", c);
  return res;
}
