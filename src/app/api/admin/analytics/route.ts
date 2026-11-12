import { requireRole } from "@/lib/auth";
import { json, route } from "@/lib/http";
import { getAnalyticsSummary } from "@/services/analytics";

export const GET = route(async (req) => {
  await requireRole(req, ["admin", "editor"]);
  return json(await getAnalyticsSummary());
});
