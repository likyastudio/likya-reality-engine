import { and, count, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { achievements, checkIns, playerAchievements, playerEvidence, playerMissions, savedLocations, type AchievementRule } from "@/db/schema";

export interface PlayerStats {
  missionsCompleted: number;
  triumphs: number;
  endingsDiscovered: number;
  evidenceCollected: number;
  checkIns: number;
  locationsSaved: number;
  completedMissionIds: string[];
  totalScore: number;
}

export async function getPlayerStats(userId: string): Promise<PlayerStats> {
  const db = getDb();
  const runs = await db
    .select({ missionId: playerMissions.missionId, endingKey: playerMissions.endingKey, endingTone: playerMissions.endingTone, score: playerMissions.score })
    .from(playerMissions)
    .where(and(eq(playerMissions.userId, userId), eq(playerMissions.status, "completed")));
  const [ev] = await db.select({ n: count() }).from(playerEvidence).where(eq(playerEvidence.userId, userId));
  const [ci] = await db.select({ n: count() }).from(checkIns).where(eq(checkIns.userId, userId));
  const [sv] = await db.select({ n: count() }).from(savedLocations).where(eq(savedLocations.userId, userId));

  const completed = new Set(runs.map((r) => r.missionId));
  const bestScore = new Map<string, number>();
  for (const r of runs) bestScore.set(r.missionId, Math.max(bestScore.get(r.missionId) ?? 0, r.score));

  return {
    missionsCompleted: completed.size,
    triumphs: new Set(runs.filter((r) => r.endingTone === "triumph").map((r) => r.missionId)).size,
    endingsDiscovered: new Set(runs.map((r) => `${r.missionId}:${r.endingKey}`)).size,
    evidenceCollected: ev?.n ?? 0,
    checkIns: ci?.n ?? 0,
    locationsSaved: sv?.n ?? 0,
    completedMissionIds: [...completed],
    totalScore: [...bestScore.values()].reduce((a, b) => a + b, 0),
  };
}

export function ruleSatisfied(rule: AchievementRule, s: PlayerStats): boolean {
  const need = rule.count ?? 1;
  switch (rule.type) {
    case "missions_completed":
      return s.missionsCompleted >= need;
    case "triumphs":
      return s.triumphs >= need;
    case "endings_discovered":
      return s.endingsDiscovered >= need;
    case "evidence_collected":
      return s.evidenceCollected >= need;
    case "check_ins":
      return s.checkIns >= need;
    case "locations_saved":
      return s.locationsSaved >= need;
    case "mission_completed":
      return !!rule.missionId && s.completedMissionIds.includes(rule.missionId);
    default:
      return false;
  }
}

export function ruleProgress(rule: AchievementRule, s: PlayerStats): { current: number; target: number } {
  const target = rule.count ?? 1;
  const current = {
    missions_completed: s.missionsCompleted,
    triumphs: s.triumphs,
    endings_discovered: s.endingsDiscovered,
    evidence_collected: s.evidenceCollected,
    check_ins: s.checkIns,
    locations_saved: s.locationsSaved,
    mission_completed: rule.missionId && s.completedMissionIds.includes(rule.missionId) ? 1 : 0,
  }[rule.type];
  return { current: Math.min(current ?? 0, target), target };
}

export type AchievementRow = typeof achievements.$inferSelect;

/** Awards any achievements the player has newly earned and returns them. */
export async function evaluateAchievements(userId: string): Promise<AchievementRow[]> {
  const db = getDb();
  const [all, owned, stats] = await Promise.all([
    db.select().from(achievements),
    db.select({ id: playerAchievements.achievementId }).from(playerAchievements).where(eq(playerAchievements.userId, userId)),
    getPlayerStats(userId),
  ]);
  const have = new Set(owned.map((o) => o.id));
  const earned = all.filter((a) => !have.has(a.id) && ruleSatisfied(a.rule, stats));
  if (earned.length) {
    await db
      .insert(playerAchievements)
      .values(earned.map((a) => ({ userId, achievementId: a.id, earnedAt: Date.now() })))
      .onConflictDoNothing();
  }
  return earned;
}

export async function listAchievements(userId: string) {
  const db = getDb();
  const [all, owned, stats] = await Promise.all([
    db.select().from(achievements).orderBy(achievements.sortOrder),
    db.select().from(playerAchievements).where(eq(playerAchievements.userId, userId)),
    getPlayerStats(userId),
  ]);
  const earnedAt = new Map(owned.map((o) => [o.achievementId, o.earnedAt]));
  return all.map((a) => ({
    id: a.id,
    title: a.title,
    description: a.description,
    icon: a.icon,
    earnedAt: earnedAt.get(a.id) ?? null,
    progress: ruleProgress(a.rule, stats),
  }));
}
