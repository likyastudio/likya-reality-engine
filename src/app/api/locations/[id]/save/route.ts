import { requireUser } from "@/lib/auth";
import { json, readJson, route } from "@/lib/http";
import { saveSchema } from "@/lib/validation";
import { setSaved } from "@/services/world";

export const POST = route<{ id: string }>(async (req, { id }) => {
  const user = await requireUser(req);
  const { saved } = await readJson(req, saveSchema);
  return json(await setSaved(user, id, saved));
});
