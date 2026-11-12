import { getRequestUser } from "@/lib/auth";
import { json, route } from "@/lib/http";
import { listMissions } from "@/services/missions";

export const GET = route(async (req) => {
  const user = await getRequestUser(req);
  return json({ missions: await listMissions(user?.id ?? null) });
});
