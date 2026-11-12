import { requireUser, toPublicUser } from "@/lib/auth";
import { json, route } from "@/lib/http";
import { getProfile } from "@/services/journal";

export const GET = route(async (req) => {
  const user = await requireUser(req);
  return json({ user: toPublicUser(user), ...(await getProfile(user.id)) });
});
