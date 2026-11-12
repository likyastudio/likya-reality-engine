import { and, asc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db/client";
import {
  checkIns,
  historicalFacts,
  historicalSources,
  locations,
  missions,
  routes,
  savedLocations,
  type CheckInMethod,
  type LocationCategory,
} from "@/db/schema";
import type { L } from "@/engine/types";
import type { User } from "@/lib/auth";
import { haversineMeters, pathLengthMeters, withinGeofence } from "@/lib/geo";
import { HttpError } from "@/lib/http";
import { evaluateAchievements } from "./achievements";
import { recordEvent, touchActivity } from "./analytics";
import { grantFieldEvidence, type EvidenceView } from "./missions";

export type LocationRow = typeof locations.$inferSelect;

export interface LocationCard {
  id: string;
  name: L;
  summary: L;
  category: LocationCategory;
  district: string;
  lat: number;
  lng: number;
  geofenceRadiusM: number;
  ticketed: boolean;
  closed: boolean;
  artMotif: string;
  missionCount: number;
  checkedIn: boolean;
  saved: boolean;
}

function toCard(l: LocationRow, extra: { missionCount: number; checkedIn: boolean; saved: boolean }): LocationCard {
  return {
    id: l.id,
    name: l.name,
    summary: l.summary,
    category: l.category,
    district: l.district,
    lat: l.lat,
    lng: l.lng,
    geofenceRadiusM: l.geofenceRadiusM,
    ticketed: l.ticketed,
    closed: !!l.closureNote,
    artMotif: l.artMotif,
    ...extra,
  };
}

export async function listLocations(userId: string | null): Promise<LocationCard[]> {
  const db = getDb();
  const rows = await db.select().from(locations).where(eq(locations.status, "published")).orderBy(asc(locations.sortOrder));
  const missionRows = await db.select({ locationId: missions.locationId }).from(missions).where(eq(missions.status, "published"));
  const [ci, sv] = userId
    ? await Promise.all([
        db.select({ id: checkIns.locationId }).from(checkIns).where(eq(checkIns.userId, userId)),
        db.select({ id: savedLocations.locationId }).from(savedLocations).where(eq(savedLocations.userId, userId)),
      ])
    : [[], []];
  const checked = new Set(ci.map((r) => r.id));
  const saved = new Set(sv.map((r) => r.id));
  return rows.map((l) =>
    toCard(l, {
      missionCount: missionRows.filter((m) => m.locationId === l.id).length,
      checkedIn: checked.has(l.id),
      saved: saved.has(l.id),
    }),
  );
}

export interface FactView {
  id: string;
  statement: L;
  period: string | null;
  source: { id: string; title: string; publisher: string; url: string; accessedOn: string; verification: "direct" | "indirect" };
}

export interface LocationDetail extends LocationCard {
  description: L;
  accessInfo: L;
  safetyNotes: L;
  closureNote: L | null;
  officialUrl: string | null;
  qrEnabled: boolean;
  facts: FactView[];
  missions: { id: string; chapter: number; title: L; synopsis: L }[];
  checkInMethod: CheckInMethod | null;
}

export async function getLocation(id: string, userId: string | null): Promise<LocationDetail | null> {
  const db = getDb();
  const [l] = await db.select().from(locations).where(and(eq(locations.id, id), eq(locations.status, "published"))).limit(1);
  if (!l) return null;
  const [factRows, missionRows] = await Promise.all([
    db
      .select({ fact: historicalFacts, source: historicalSources })
      .from(historicalFacts)
      .innerJoin(historicalSources, eq(historicalSources.id, historicalFacts.sourceId))
      .where(and(eq(historicalFacts.locationId, id), eq(historicalFacts.status, "published")))
      .orderBy(asc(historicalFacts.sortOrder)),
    db
      .select({ id: missions.id, chapter: missions.chapter, title: missions.title, synopsis: missions.synopsis })
      .from(missions)
      .where(and(eq(missions.locationId, id), eq(missions.status, "published")))
      .orderBy(asc(missions.chapter)),
  ]);
  let checkInMethod: CheckInMethod | null = null;
  let saved = false;
  if (userId) {
    const [ci] = await db.select().from(checkIns).where(and(eq(checkIns.userId, userId), eq(checkIns.locationId, id))).limit(1);
    const [sv] = await db.select().from(savedLocations).where(and(eq(savedLocations.userId, userId), eq(savedLocations.locationId, id))).limit(1);
    checkInMethod = ci?.method ?? null;
    saved = !!sv;
  }
  return {
    ...toCard(l, { missionCount: missionRows.length, checkedIn: !!checkInMethod, saved }),
    description: l.description,
    accessInfo: l.accessInfo,
    safetyNotes: l.safetyNotes,
    closureNote: l.closureNote ?? null,
    officialUrl: l.officialUrl,
    qrEnabled: l.qrEnabled && !!l.qrToken,
    facts: factRows.map(({ fact, source }) => ({
      id: fact.id,
      statement: fact.statement,
      period: fact.period,
      source: { id: source.id, title: source.title, publisher: source.publisher, url: source.url, accessedOn: source.accessedOn, verification: source.verification },
    })),
    missions: missionRows,
    checkInMethod,
  };
}

export interface RouteGuide {
  id: string;
  name: L;
  description: L;
  mode: "walk" | "drive";
  safetyNote: L;
  stops: { id: string; name: L; lat: number; lng: number }[];
  /** Sum of straight-line legs; real walking or driving distance is longer. */
  straightLineM: number;
}

export async function listRouteGuides(): Promise<RouteGuide[]> {
  const db = getDb();
  const rows = await db.select().from(routes).where(eq(routes.status, "published")).orderBy(asc(routes.sortOrder));
  const ids = [...new Set(rows.flatMap((r) => r.locationIds))];
  const locs = ids.length
    ? await db
        .select({ id: locations.id, name: locations.name, lat: locations.lat, lng: locations.lng })
        .from(locations)
        .where(and(inArray(locations.id, ids), eq(locations.status, "published")))
    : [];
  return rows.map((r) => {
    const stops = r.locationIds.map((id) => locs.find((l) => l.id === id)).filter((s): s is NonNullable<typeof s> => !!s);
    return { id: r.id, name: r.name, description: r.description, mode: r.mode, safetyNote: r.safetyNote, stops, straightLineM: Math.round(pathLengthMeters(stops)) };
  });
}

export type CheckInInput = { method: "geo"; lat: number; lng: number; accuracy?: number } | { method: "manual" };

export interface CheckInResult {
  locationId: string;
  method: CheckInMethod;
  alreadyCheckedIn: boolean;
  fieldEvidence: EvidenceView[];
  newAchievements: { id: string; title: L; description: L; icon: string }[];
}

async function completeCheckIn(user: User, location: LocationRow, method: CheckInMethod): Promise<CheckInResult> {
  const db = getDb();
  const [existing] = await db.select().from(checkIns).where(and(eq(checkIns.userId, user.id), eq(checkIns.locationId, location.id))).limit(1);
  if (!existing) {
    // Only the fact of the visit and the method are stored. No coordinates, ever.
    await db.insert(checkIns).values({ userId: user.id, locationId: location.id, method, createdAt: Date.now() }).onConflictDoNothing();
    await recordEvent(user, "check_in", { locationId: location.id, detail: method });
  }
  const fieldEvidence = await grantFieldEvidence(user.id, location.id);
  await touchActivity(user);
  const newAchievements = (await evaluateAchievements(user.id)).map(({ id, title, description, icon }) => ({ id, title, description, icon }));
  return { locationId: location.id, method: existing?.method ?? method, alreadyCheckedIn: !!existing, fieldEvidence, newAchievements };
}

async function publishedLocation(id: string): Promise<LocationRow> {
  const [l] = await getDb().select().from(locations).where(and(eq(locations.id, id), eq(locations.status, "published"))).limit(1);
  if (!l) throw new HttpError(404, "location_not_found", "Location not found.");
  return l;
}

/**
 * Check-in by GPS or by manual confirmation. GPS coordinates are used once, in memory,
 * to test the geofence and are then discarded. Manual confirmation is always available,
 * so nobody has to share their location to play.
 */
export async function checkIn(user: User, locationId: string, input: CheckInInput): Promise<CheckInResult> {
  const location = await publishedLocation(locationId);
  if (input.method === "geo") {
    if (location.closureNote) {
      throw new HttpError(409, "location_closed", "This venue is reported closed. Use remote participation instead.");
    }
    const inside = withinGeofence({ lat: input.lat, lng: input.lng }, location, location.geofenceRadiusM, input.accuracy ?? 0);
    if (!inside) {
      const distance = haversineMeters({ lat: input.lat, lng: input.lng }, location);
      throw new HttpError(422, "outside_geofence", "You do not appear to be at this location yet.", {
        // Rounded so the response does not echo a precise position back.
        distanceM: Math.round(distance / 50) * 50,
        radiusM: location.geofenceRadiusM,
      });
    }
    return completeCheckIn(user, location, "geo");
  }
  return completeCheckIn(user, location, "manual");
}

export async function checkInByQr(user: User, token: string): Promise<CheckInResult & { locationName: L }> {
  const [location] = await getDb()
    .select()
    .from(locations)
    .where(and(eq(locations.qrToken, token), eq(locations.qrEnabled, true), eq(locations.status, "published")))
    .limit(1);
  if (!location) throw new HttpError(404, "qr_not_found", "This QR code is not active.");
  if (location.closureNote) throw new HttpError(409, "location_closed", "This venue is reported closed.");
  return { ...(await completeCheckIn(user, location, "qr")), locationName: location.name };
}

export async function findLocationByQr(token: string): Promise<Pick<LocationRow, "id" | "name" | "safetyNotes" | "closureNote"> | null> {
  const [l] = await getDb()
    .select({ id: locations.id, name: locations.name, safetyNotes: locations.safetyNotes, closureNote: locations.closureNote })
    .from(locations)
    .where(and(eq(locations.qrToken, token), eq(locations.qrEnabled, true), eq(locations.status, "published")))
    .limit(1);
  return l ?? null;
}

export async function setSaved(user: User, locationId: string, saved: boolean): Promise<{ saved: boolean; newAchievements: { id: string; title: L; description: L; icon: string }[] }> {
  const location = await publishedLocation(locationId);
  const db = getDb();
  if (saved) {
    const inserted = await db
      .insert(savedLocations)
      .values({ userId: user.id, locationId: location.id, createdAt: Date.now() })
      .onConflictDoNothing()
      .returning({ id: savedLocations.locationId });
    if (inserted.length) await recordEvent(user, "location_saved", { locationId: location.id });
  } else {
    await db.delete(savedLocations).where(and(eq(savedLocations.userId, user.id), eq(savedLocations.locationId, location.id)));
  }
  const newAchievements = saved ? (await evaluateAchievements(user.id)).map(({ id, title, description, icon }) => ({ id, title, description, icon })) : [];
  return { saved, newAchievements };
}
