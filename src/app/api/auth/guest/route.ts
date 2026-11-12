import { getRequestUser } from "@/lib/auth";
import { clientIp, route } from "@/lib/http";
import { requestLocale } from "@/lib/prefs";
import { rateLimit } from "@/lib/rate-limit";
import { signedIn } from "@/lib/respond";
import { createGuest } from "@/services/account";

export const POST = route(async (req) => {
  const existing = await getRequestUser(req);
  if (existing) return signedIn(existing, null);
  rateLimit(`guest:${clientIp(req)}`, 20, 60 * 60 * 1000);
  const { user, token } = await createGuest(requestLocale(req));
  return signedIn(user, token, 201);
});
