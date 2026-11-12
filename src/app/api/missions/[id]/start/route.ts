import { requireUser } from "@/lib/auth";
import { json, route } from "@/lib/http";
import { startMissionSchema } from "@/lib/validation";
import { startMission } from "@/services/missions";

export const POST = route<{ id: string }>(async (req, { id }) => {
  const user = await requireUser(req);
  const body = startMissionSchema.parse(await req.json().catch(() => undefined));
  return json({ run: await startMission(user, id, { restart: body?.restart }) });
});
