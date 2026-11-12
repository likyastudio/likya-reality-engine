import { requireRole } from "@/lib/auth";
import { HttpError, json, route } from "@/lib/http";
import { assertResource, listResource, saveResource } from "@/services/admin";

export const GET = route<{ resource: string }>(async (req, { resource }) => {
  await requireRole(req, ["admin", "editor"]);
  const url = new URL(req.url);
  const records = await listResource(assertResource(resource), {
    missionId: url.searchParams.get("missionId") ?? undefined,
    locationId: url.searchParams.get("locationId") ?? undefined,
  });
  return json({ records });
});

export const POST = route<{ resource: string }>(async (req, { resource }) => {
  const actor = await requireRole(req, ["admin", "editor"]);
  const body = await req.json().catch(() => {
    throw new HttpError(400, "invalid_json", "Request body must be valid JSON.");
  });
  return json({ record: await saveResource(assertResource(resource), null, body, actor) }, { status: 201 });
});
