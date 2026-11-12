import { eq } from "drizzle-orm";
import QRCode from "qrcode";
import { getDb } from "@/db/client";
import { locations } from "@/db/schema";
import { requireRole } from "@/lib/auth";
import { HttpError, json, readJson, route } from "@/lib/http";
import { publishSchema } from "@/lib/validation";
import { assertResource, listRevisions, setStatus, validateMission } from "@/services/admin";

type P = { resource: string; id: string; action: string };

export const GET = route<P>(async (req, params) => {
  await requireRole(req, ["admin", "editor"]);
  const resource = assertResource(params.resource);
  const id = decodeURIComponent(params.id);

  if (params.action === "revisions") return json({ revisions: await listRevisions(resource, id) });
  if (params.action === "validate" && resource === "missions") return json({ report: await validateMission(id) });
  if (params.action === "qr" && resource === "locations") {
    const [loc] = await getDb().select().from(locations).where(eq(locations.id, id)).limit(1);
    if (!loc) throw new HttpError(404, "not_found", "Location not found.");
    if (!loc.qrEnabled || !loc.qrToken) throw new HttpError(409, "qr_disabled", "QR check-in is not enabled for this location.");
    const base = (process.env.APP_URL || new URL(req.url).origin).replace(/\/$/, "");
    const url = `${base}/qr/${loc.qrToken}`;
    const svg = await QRCode.toString(url, { type: "svg", margin: 2, errorCorrectionLevel: "M" });
    return json({ url, svg });
  }
  throw new HttpError(404, "unknown_action", "Unknown action.");
});

export const POST = route<P>(async (req, params) => {
  const actor = await requireRole(req, ["admin", "editor"]);
  const resource = assertResource(params.resource);
  if (params.action !== "status") throw new HttpError(404, "unknown_action", "Unknown action.");
  const { status } = await readJson(req, publishSchema);
  return json({ record: await setStatus(resource, decodeURIComponent(params.id), status, actor) });
});
