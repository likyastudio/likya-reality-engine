import { requireUser } from "@/lib/auth";
import { json, route } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { checkInByQr } from "@/services/world";

export const POST = route<{ token: string }>(async (req, { token }) => {
  const user = await requireUser(req);
  rateLimit(`qr:${user.id}`, 30, 10 * 60 * 1000);
  return json(await checkInByQr(user, token));
});
