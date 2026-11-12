import { requireUser } from "@/lib/auth";
import { json, route } from "@/lib/http";
import { getJournal } from "@/services/journal";

export const GET = route(async (req) => {
  const user = await requireUser(req);
  return json(await getJournal(user.id));
});
