import { z } from "zod";
import { getRequestUser } from "@/lib/auth";
import { json, readJson, route } from "@/lib/http";
import { preferenceCookies, requestLocale, requestPrefs } from "@/lib/prefs";
import { localeSchema, prefsSchema } from "@/lib/validation";
import { updateAccount } from "@/services/account";

const schema = z.object({ locale: localeSchema.optional(), prefs: prefsSchema.optional() });

/** Language and accessibility settings. Works without an account; synced to the account when signed in. */
export const POST = route(async (req) => {
  const input = await readJson(req, schema);
  const user = await getRequestUser(req);
  const locale = input.locale ?? user?.locale ?? requestLocale(req);
  const prefs = { ...requestPrefs(req), ...(user?.prefs ?? {}), ...(input.prefs ?? {}) };
  if (user) await updateAccount(user, { locale, prefs });
  const res = json({ locale, prefs });
  for (const c of preferenceCookies(locale, prefs)) res.headers.append("Set-Cookie", c);
  return res;
});
