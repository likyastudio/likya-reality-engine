import { requireUser } from "@/lib/auth";
import { json, readJson, route } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { checkInSchema } from "@/lib/validation";
import { checkIn } from "@/services/world";

export const POST = route<{ id: string }>(async (req, { id }) => {
  const user = await requireUser(req);
  rateLimit(`checkin:${user.id}`, 30, 10 * 60 * 1000);
  return json(await checkIn(user, id, await readJson(req, checkInSchema)));
});
