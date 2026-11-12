import { requireRole } from "@/lib/auth";
import { json, route } from "@/lib/http";
import { restoreRevision } from "@/services/admin";

export const POST = route<{ id: string }>(async (req, { id }) => {
  const actor = await requireRole(req, ["admin", "editor"]);
  return json({ record: await restoreRevision(id, actor) });
});
