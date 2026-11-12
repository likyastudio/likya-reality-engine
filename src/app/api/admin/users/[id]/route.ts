import { requireRole } from "@/lib/auth";
import { json, readJson, route } from "@/lib/http";
import { adminUserUpdateSchema } from "@/lib/validation";
import { deleteUser, updateUser } from "@/services/admin";

export const PATCH = route<{ id: string }>(async (req, { id }) => {
  const actor = await requireRole(req, ["admin"]);
  return json({ user: await updateUser(actor, id, await readJson(req, adminUserUpdateSchema)) });
});

export const DELETE = route<{ id: string }>(async (req, { id }) => {
  const actor = await requireRole(req, ["admin"]);
  await deleteUser(actor, id);
  return json({ ok: true });
});
