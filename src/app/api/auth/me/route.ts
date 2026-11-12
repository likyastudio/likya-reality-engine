import { getRequestUser, toPublicUser } from "@/lib/auth";
import { json, route } from "@/lib/http";

export const GET = route(async (req) => {
  const user = await getRequestUser(req);
  return json({ user: user ? toPublicUser(user) : null });
});
