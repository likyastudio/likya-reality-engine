import type { MetadataRoute } from "next";
import { listMissions } from "@/services/missions";
import { listLocations } from "@/services/world";

export const dynamic = "force-dynamic";

const APP_URL = (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [locations, missions] = await Promise.all([listLocations(null), listMissions(null)]).catch(() => [[], []] as const);
  const now = new Date();
  return [
    { url: `${APP_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${APP_URL}/map`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${APP_URL}/missions`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${APP_URL}/characters`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${APP_URL}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    ...locations.map((l) => ({ url: `${APP_URL}/locations/${l.id}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...missions.map((m) => ({ url: `${APP_URL}/missions/${m.id}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
