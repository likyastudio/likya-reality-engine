import { and, count, eq, gte, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { activityDays, analyticsEvents, checkIns, locations, missions, playerMissions, savedLocations, users } from "@/db/schema";
import type { User } from "@/lib/auth";

type EventType = (typeof analyticsEvents.$inferInsert)["type"];

export const dayOf = (ms: number = Date.now()) => new Date(ms).toISOString().slice(0, 10);

/**
 * Records an aggregate event. Events never carry a user id, and nothing at all
 * is recorded for players who have opted out of analytics.
 */
export async function recordEvent(
  user: Pick<User, "id" | "prefs"> | null,
  type: EventType,
  fields: { missionId?: string; locationId?: string; detail?: string } = {},
): Promise<void> {
  if (user?.prefs?.analyticsOptOut) return;
  try {
    await getDb().insert(analyticsEvents).values({
      type,
      missionId: fields.missionId ?? null,
      locationId: fields.locationId ?? null,
      detail: fields.detail ?? null,
      day: dayOf(),
    });
  } catch (err) {
    console.error("[analytics] failed to record event", err);
  }
}

/** Marks the user active today (used only for aggregate retention) and refreshes lastActiveAt. */
export async function touchActivity(user: Pick<User, "id" | "prefs">): Promise<void> {
  const db = getDb();
  try {
    await db.update(users).set({ lastActiveAt: Date.now() }).where(eq(users.id, user.id));
    if (user.prefs?.analyticsOptOut) return;
    await db.insert(activityDays).values({ userId: user.id, day: dayOf() }).onConflictDoNothing();
  } catch (err) {
    console.error("[analytics] failed to record activity", err);
  }
}

/** Smallest group size shown exactly; smaller non-zero groups are reported as "fewer than k". */
export function minCohort(): number {
  const n = Number(process.env.ANALYTICS_MIN_COHORT ?? 3);
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 3;
}

export interface Suppressed {
  value: number | null;
  /** True when the real value is between 1 and k-1 and has been withheld. */
  suppressed: boolean;
}

export function suppress(n: number, k: number = minCohort()): Suppressed {
  if (n > 0 && n < k) return { value: null, suppressed: true };
  return { value: n, suppressed: false };
}

export interface AnalyticsSummary {
  minCohort: number;
  totals: { players: Suppressed; registered: Suppressed; guests: Suppressed; activeLast7Days: Suppressed; checkIns: Suppressed };
  missions: { id: string; title: { tr: string; en: string }; started: Suppressed; completed: Suppressed; completionRate: number | null; endings: { key: string; count: Suppressed }[] }[];
  locations: { id: string; name: { tr: string; en: string }; views: Suppressed; checkIns: Suppressed; saves: Suppressed }[];
  daily: { day: string; activePlayers: Suppressed }[];
  retention: { cohortSize: Suppressed; day1: number | null; day7: number | null };
}

export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  const db = getDb();
  const k = minCohort();
  const today = dayOf();
  const daysAgo = (n: number) => dayOf(Date.now() - n * 86_400_000);

  const [userTotals] = await db
    .select({
      players: count(),
      guests: sql<number>`sum(case when ${users.isGuest} = 1 then 1 else 0 end)`,
    })
    .from(users)
    .where(eq(users.role, "player"));
  const [active7] = await db
    .select({ n: sql<number>`count(distinct ${activityDays.userId})` })
    .from(activityDays)
    .where(gte(activityDays.day, daysAgo(6)));
  const [checkInTotal] = await db.select({ n: count() }).from(checkIns);

  /* Missions: started = distinct players with any attempt, completed = distinct players with a completed attempt. */
  const missionRows = await db.select({ id: missions.id, title: missions.title, chapter: missions.chapter }).from(missions).orderBy(missions.chapter);
  const startedRows = await db
    .select({ missionId: playerMissions.missionId, n: sql<number>`count(distinct ${playerMissions.userId})` })
    .from(playerMissions)
    .groupBy(playerMissions.missionId);
  const completedRows = await db
    .select({ missionId: playerMissions.missionId, n: sql<number>`count(distinct ${playerMissions.userId})` })
    .from(playerMissions)
    .where(eq(playerMissions.status, "completed"))
    .groupBy(playerMissions.missionId);
  const endingRows = await db
    .select({ missionId: playerMissions.missionId, endingKey: playerMissions.endingKey, n: count() })
    .from(playerMissions)
    .where(eq(playerMissions.status, "completed"))
    .groupBy(playerMissions.missionId, playerMissions.endingKey);
  const startedBy = new Map(startedRows.map((r) => [r.missionId, Number(r.n)]));
  const completedBy = new Map(completedRows.map((r) => [r.missionId, Number(r.n)]));

  /* Locations */
  const locationRows = await db.select({ id: locations.id, name: locations.name }).from(locations).orderBy(locations.sortOrder);
  const viewRows = await db
    .select({ locationId: analyticsEvents.locationId, n: count() })
    .from(analyticsEvents)
    .where(eq(analyticsEvents.type, "location_viewed"))
    .groupBy(analyticsEvents.locationId);
  const checkInRows = await db.select({ locationId: checkIns.locationId, n: count() }).from(checkIns).groupBy(checkIns.locationId);
  const saveRows = await db.select({ locationId: savedLocations.locationId, n: count() }).from(savedLocations).groupBy(savedLocations.locationId);
  const viewsBy = new Map(viewRows.map((r) => [r.locationId, r.n]));
  const checkInsBy = new Map(checkInRows.map((r) => [r.locationId, r.n]));
  const savesBy = new Map(saveRows.map((r) => [r.locationId, r.n]));

  /* Daily active players, last 14 days */
  const dailyRows = await db
    .select({ day: activityDays.day, n: count() })
    .from(activityDays)
    .where(gte(activityDays.day, daysAgo(13)))
    .groupBy(activityDays.day);
  const dailyBy = new Map(dailyRows.map((r) => [r.day, r.n]));
  const daily = Array.from({ length: 14 }, (_, i) => {
    const day = daysAgo(13 - i);
    return { day, activePlayers: suppress(dailyBy.get(day) ?? 0, k) };
  });

  /* Retention: of players first seen at least N days ago, the share active exactly N days after their first day. */
  const firstSeen = db
    .select({ userId: activityDays.userId, first: sql<string>`min(${activityDays.day})`.as("first") })
    .from(activityDays)
    .groupBy(activityDays.userId)
    .as("first_seen");
  const retentionFor = async (n: number) => {
    const [cohort] = await db
      .select({ n: count() })
      .from(firstSeen)
      .where(sql`${firstSeen.first} <= date(${today}, ${`-${n} day`})`);
    const [returned] = await db
      .select({ n: count() })
      .from(firstSeen)
      .innerJoin(activityDays, and(eq(activityDays.userId, firstSeen.userId), sql`${activityDays.day} = date(${firstSeen.first}, ${`+${n} day`})`))
      .where(sql`${firstSeen.first} <= date(${today}, ${`-${n} day`})`);
    return { cohort: cohort?.n ?? 0, returned: returned?.n ?? 0 };
  };
  const d1 = await retentionFor(1);
  const d7 = await retentionFor(7);
  const rate = (r: { cohort: number; returned: number }) => (r.cohort >= k ? Math.round((r.returned / r.cohort) * 100) : null);

  const players = userTotals?.players ?? 0;
  const guests = Number(userTotals?.guests ?? 0);

  return {
    minCohort: k,
    totals: {
      players: suppress(players, k),
      registered: suppress(players - guests, k),
      guests: suppress(guests, k),
      activeLast7Days: suppress(Number(active7?.n ?? 0), k),
      checkIns: suppress(checkInTotal?.n ?? 0, k),
    },
    missions: missionRows.map((m) => {
      const started = startedBy.get(m.id) ?? 0;
      const completed = completedBy.get(m.id) ?? 0;
      return {
        id: m.id,
        title: m.title,
        started: suppress(started, k),
        completed: suppress(completed, k),
        completionRate: started >= k ? Math.round((completed / started) * 100) : null,
        endings: endingRows.filter((e) => e.missionId === m.id && e.endingKey).map((e) => ({ key: e.endingKey!, count: suppress(e.n, k) })),
      };
    }),
    locations: locationRows.map((l) => ({
      id: l.id,
      name: l.name,
      views: suppress(viewsBy.get(l.id) ?? 0, k),
      checkIns: suppress(checkInsBy.get(l.id) ?? 0, k),
      saves: suppress(savesBy.get(l.id) ?? 0, k),
    })),
    daily,
    retention: { cohortSize: suppress(d1.cohort, k), day1: rate(d1), day7: rate(d7) },
  };
}
