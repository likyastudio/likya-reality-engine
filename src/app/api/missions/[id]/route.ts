import { getRequestUser } from "@/lib/auth";
import { HttpError, json, route } from "@/lib/http";
import { getMissionDetail } from "@/services/missions";

export const GET = route<{ id: string }>(async (req, { id }) => {
  const user = await getRequestUser(req);
  const mission = await getMissionDetail(id, user?.id ?? null);
  if (!mission) throw new HttpError(404, "mission_not_found", "Mission not found.");
  // Titles of endings the player has not reached are withheld.
  return json({ mission: { ...mission, endings: mission.endings.map((e) => (e.found ? e : { key: null, title: null, tone: null, found: false })) } });
});
