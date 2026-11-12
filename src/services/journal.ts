import { asc, desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db/client";
import {
  characters,
  checkIns,
  evidence,
  evidenceLinks,
  historicalFacts,
  historicalSources,
  locations,
  missions,
  playerEvidence,
  playerMissions,
  savedLocations,
  type CheckInMethod,
  type EvidenceKind,
} from "@/db/schema";
import type { EndingTone, L } from "@/engine/types";
import { getPlayerStats, listAchievements, type PlayerStats } from "./achievements";

export interface JournalEntry {
  id: string;
  name: L;
  description: L;
  kind: EvidenceKind;
  collectedAt: number;
  /** The verified fact this fictional clue draws on, if any. */
  fact: { statement: L; sourceTitle: string; sourceUrl: string } | null;
}

export interface JournalMission {
  missionId: string;
  chapter: number;
  title: L;
  total: number;
  entries: JournalEntry[];
  /** Relationships revealed because the player holds both clues. */
  links: { from: string; to: string; relation: L }[];
  hiddenLinks: number;
}

export async function getJournal(userId: string): Promise<{ missions: JournalMission[]; collected: number; total: number }> {
  const db = getDb();
  const [held, missionRows, allEvidence, allLinks] = await Promise.all([
    db.select().from(playerEvidence).where(eq(playerEvidence.userId, userId)),
    db.select({ id: missions.id, chapter: missions.chapter, title: missions.title }).from(missions).where(eq(missions.status, "published")).orderBy(asc(missions.chapter)),
    db.select().from(evidence).orderBy(asc(evidence.sortOrder)),
    db.select().from(evidenceLinks),
  ]);
  const heldAt = new Map(held.map((h) => [h.evidenceId, h.collectedAt]));
  const factIds = [...new Set(allEvidence.filter((e) => e.factId && heldAt.has(e.id)).map((e) => e.factId!))];
  const facts = factIds.length
    ? await db
        .select({ id: historicalFacts.id, statement: historicalFacts.statement, sourceTitle: historicalSources.title, sourceUrl: historicalSources.url })
        .from(historicalFacts)
        .innerJoin(historicalSources, eq(historicalSources.id, historicalFacts.sourceId))
        .where(inArray(historicalFacts.id, factIds))
    : [];
  const factBy = new Map(facts.map((f) => [f.id, f]));
  const published = new Set(missionRows.map((m) => m.id));

  const out: JournalMission[] = missionRows.map((m) => {
    const mine = allEvidence.filter((e) => e.missionId === m.id);
    const links = allLinks.filter((l) => l.missionId === m.id);
    const open = links.filter((l) => heldAt.has(l.fromEvidenceId) && heldAt.has(l.toEvidenceId));
    return {
      missionId: m.id,
      chapter: m.chapter,
      title: m.title,
      total: mine.length,
      entries: mine
        .filter((e) => heldAt.has(e.id))
        .map((e) => {
          const f = e.factId ? factBy.get(e.factId) : undefined;
          return {
            id: e.id,
            name: e.name,
            description: e.description,
            kind: e.kind,
            collectedAt: heldAt.get(e.id)!,
            fact: f ? { statement: f.statement, sourceTitle: f.sourceTitle, sourceUrl: f.sourceUrl } : null,
          };
        }),
      links: open.map((l) => ({ from: l.fromEvidenceId, to: l.toEvidenceId, relation: l.relation })),
      hiddenLinks: links.length - open.length,
    };
  });

  return {
    missions: out,
    collected: allEvidence.filter((e) => published.has(e.missionId) && heldAt.has(e.id)).length,
    total: allEvidence.filter((e) => published.has(e.missionId)).length,
  };
}

export interface ProfileView {
  stats: PlayerStats;
  achievements: Awaited<ReturnType<typeof listAchievements>>;
  completed: { missionId: string; chapter: number; title: L; endings: { key: string; tone: EndingTone | null; title: L | null }[]; bestScore: number; attempts: number }[];
  checkIns: { locationId: string; name: L; method: CheckInMethod; createdAt: number }[];
  saved: { locationId: string; name: L; summary: L; artMotif: string }[];
}

export async function getProfile(userId: string): Promise<ProfileView> {
  const db = getDb();
  const [stats, achievementList, runs, ci, sv] = await Promise.all([
    getPlayerStats(userId),
    listAchievements(userId),
    db
      .select({ run: playerMissions, chapter: missions.chapter, title: missions.title })
      .from(playerMissions)
      .innerJoin(missions, eq(missions.id, playerMissions.missionId))
      .where(eq(playerMissions.userId, userId))
      .orderBy(asc(missions.chapter)),
    db
      .select({ locationId: checkIns.locationId, name: locations.name, method: checkIns.method, createdAt: checkIns.createdAt })
      .from(checkIns)
      .innerJoin(locations, eq(locations.id, checkIns.locationId))
      .where(eq(checkIns.userId, userId))
      .orderBy(desc(checkIns.createdAt)),
    db
      .select({ locationId: savedLocations.locationId, name: locations.name, summary: locations.summary, artMotif: locations.artMotif })
      .from(savedLocations)
      .innerJoin(locations, eq(locations.id, savedLocations.locationId))
      .where(eq(savedLocations.userId, userId))
      .orderBy(desc(savedLocations.createdAt)),
  ]);

  const byMission = new Map<string, ProfileView["completed"][number]>();
  for (const { run, chapter, title } of runs) {
    const entry = byMission.get(run.missionId) ?? { missionId: run.missionId, chapter, title, endings: [], bestScore: 0, attempts: 0 };
    entry.attempts++;
    if (run.status === "completed" && run.endingKey) {
      entry.bestScore = Math.max(entry.bestScore, run.score);
      if (!entry.endings.some((e) => e.key === run.endingKey)) entry.endings.push({ key: run.endingKey, tone: run.endingTone, title: null });
    }
    byMission.set(run.missionId, entry);
  }
  const completed = [...byMission.values()].filter((m) => m.endings.length > 0);
  if (completed.length) {
    const { scenes } = await import("@/db/schema");
    const endingScenes = await db.select({ missionId: scenes.missionId, ending: scenes.ending }).from(scenes).where(eq(scenes.kind, "ending"));
    for (const m of completed) {
      for (const e of m.endings) {
        e.title = endingScenes.find((s) => s.missionId === m.missionId && s.ending?.key === e.key)?.ending?.title ?? null;
      }
    }
  }

  return { stats, achievements: achievementList, completed, checkIns: ci, saved: sv };
}

export interface CharacterProfile {
  id: string;
  name: string;
  role: L;
  bio: L;
  voice: L;
  accent: string;
  /** True once the player has started a mission this character appears in. */
  met: boolean;
  missions: { id: string; chapter: number; title: L }[];
}

export async function listCharacters(userId: string | null): Promise<CharacterProfile[]> {
  const db = getDb();
  const [chars, missionRows, started] = await Promise.all([
    db.select().from(characters).where(eq(characters.status, "published")).orderBy(asc(characters.sortOrder)),
    db.select({ id: missions.id, chapter: missions.chapter, title: missions.title, characterIds: missions.characterIds }).from(missions).where(eq(missions.status, "published")).orderBy(asc(missions.chapter)),
    userId ? db.select({ missionId: playerMissions.missionId }).from(playerMissions).where(eq(playerMissions.userId, userId)) : Promise.resolve([]),
  ]);
  const startedIds = new Set(started.map((s) => s.missionId));
  return chars.map((c) => {
    const appearsIn = missionRows.filter((m) => m.characterIds.includes(c.id));
    return {
      id: c.id,
      name: c.name,
      role: c.role,
      bio: c.bio,
      voice: c.voice,
      accent: c.accent,
      met: appearsIn.some((m) => startedIds.has(m.id)),
      missions: appearsIn.map(({ id, chapter, title }) => ({ id, chapter, title })),
    };
  });
}
