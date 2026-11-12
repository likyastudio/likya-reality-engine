import { requireUser } from "@/lib/auth";
import { json, route } from "@/lib/http";
import { getRun } from "@/services/missions";

export const GET = route<{ id: string }>(async (req, { id }) => {
  const user = await requireUser(req);
  return json({ run: await getRun(user, id) });
});
