import { requireUser } from "@/lib/auth";
import { json, readJson, route } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { choiceSchema } from "@/lib/validation";
import { makeChoice } from "@/services/missions";

export const POST = route<{ id: string }>(async (req, { id }) => {
  const user = await requireUser(req);
  rateLimit(`choose:${user.id}`, 120, 60 * 1000);
  const { choiceKey } = await readJson(req, choiceSchema);
  return json(await makeChoice(user, id, choiceKey));
});
