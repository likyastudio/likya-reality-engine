import { sql } from "drizzle-orm";
import { activeProviderName } from "@/ai";
import { getDb } from "@/db/client";
import { json, route } from "@/lib/http";

export const GET = route(async () => {
  let database = "ok";
  try {
    await getDb().run(sql`select 1`);
  } catch {
    database = "unavailable";
  }
  return json({ status: database === "ok" ? "ok" : "degraded", database, ai: activeProviderName() }, { status: database === "ok" ? 200 : 503 });
});
