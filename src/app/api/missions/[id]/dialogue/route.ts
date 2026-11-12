import { requireUser } from "@/lib/auth";
import { json, readJson, route } from "@/lib/http";
import { requestLocale } from "@/lib/prefs";
import { rateLimit } from "@/lib/rate-limit";
import { dialogueSchema } from "@/lib/validation";
import { askCharacter, getDialogue } from "@/services/dialogue";

export const GET = route<{ id: string }>(async (req, { id }) => {
  const user = await requireUser(req);
  return json({ messages: await getDialogue(user, id) });
});

export const POST = route<{ id: string }>(async (req, { id }) => {
  const user = await requireUser(req);
  rateLimit(`dialogue:${user.id}`, 30, 5 * 60 * 1000);
  const { message } = await readJson(req, dialogueSchema);
  return json(await askCharacter(user, id, message, requestLocale(req)));
});
