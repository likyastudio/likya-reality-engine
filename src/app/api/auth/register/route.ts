import { clientIp, readJson, route } from "@/lib/http";
import { requestLocale } from "@/lib/prefs";
import { rateLimit } from "@/lib/rate-limit";
import { signedIn } from "@/lib/respond";
import { registerSchema } from "@/lib/validation";
import { register } from "@/services/account";

export const POST = route(async (req) => {
  rateLimit(`register:${clientIp(req)}`, 10, 60 * 60 * 1000);
  const input = await readJson(req, registerSchema);
  const { user, token } = await register({ ...input, locale: input.locale ?? requestLocale(req) });
  return signedIn(user, token, 201);
});
