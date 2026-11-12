import { requireUser } from "@/lib/auth";
import { json, route } from "@/lib/http";
import { clearDialogue } from "@/services/dialogue";

export const DELETE = route(async (req) => {
  await clearDialogue(await requireUser(req));
  return json({ ok: true });
});
