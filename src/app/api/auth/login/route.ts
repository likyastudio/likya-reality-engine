import { clientIp, readJson, route } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { signedIn } from "@/lib/respond";
import { loginSchema } from "@/lib/validation";
import { login } from "@/services/account";

export const POST = route(async (req) => {
  const input = await readJson(req, loginSchema);
  rateLimit(`login:${clientIp(req)}:${input.email}`, 10, 10 * 60 * 1000);
  const { user, token } = await login(input);
  return signedIn(user, token);
});
