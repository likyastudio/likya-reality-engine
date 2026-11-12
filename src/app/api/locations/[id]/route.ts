import { getRequestUser } from "@/lib/auth";
import { HttpError, json, route } from "@/lib/http";
import { getLocation } from "@/services/world";

export const GET = route<{ id: string }>(async (req, { id }) => {
  const user = await getRequestUser(req);
  const location = await getLocation(id, user?.id ?? null);
  if (!location) throw new HttpError(404, "location_not_found", "Location not found.");
  return json({ location });
});
