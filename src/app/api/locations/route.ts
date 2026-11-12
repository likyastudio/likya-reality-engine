import { getRequestUser } from "@/lib/auth";
import { json, route } from "@/lib/http";
import { listLocations, listRouteGuides } from "@/services/world";

export const GET = route(async (req) => {
  const user = await getRequestUser(req);
  const [locations, routes] = await Promise.all([listLocations(user?.id ?? null), listRouteGuides()]);
  return json({ locations, routes });
});
