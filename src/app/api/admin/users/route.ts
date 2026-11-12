import { requireRole } from "@/lib/auth";
import { json, route } from "@/lib/http";
import { listUsers } from "@/services/admin";

export const GET = route(async (req) => {
  await requireRole(req, ["admin"]);
  return json({ users: await listUsers() });
});
