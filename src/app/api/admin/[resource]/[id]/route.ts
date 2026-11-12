import { requireRole } from "@/lib/auth";
import { HttpError, json, route } from "@/lib/http";
import { assertResource, deleteResource, getResource, saveResource } from "@/services/admin";

type P = { resource: string; id: string };

export const GET = route<P>(async (req, { resource, id }) => {
  await requireRole(req, ["admin", "editor"]);
  return json({ record: await getResource(assertResource(resource), decodeURIComponent(id)) });
});

export const PUT = route<P>(async (req, { resource, id }) => {
  const actor = await requireRole(req, ["admin", "editor"]);
  const body = await req.json().catch(() => {
    throw new HttpError(400, "invalid_json", "Request body must be valid JSON.");
  });
  return json({ record: await saveResource(assertResource(resource), decodeURIComponent(id), body, actor) });
});

export const DELETE = route<P>(async (req, { resource, id }) => {
  const actor = await requireRole(req, ["admin"]);
  await deleteResource(assertResource(resource), decodeURIComponent(id), actor);
  return json({ ok: true });
});
