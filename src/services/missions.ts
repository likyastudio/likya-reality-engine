import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db/client";
import {
  characters,
  checkIns,
  evidence,
  locations,
  missions,
  playerEvidence,
  playerMissions,
  sceneChoices,
  scenes,
  type EvidenceKind,
} from "@/db/schema";
import { choose, grantExternalEvidence, startRun, viewScene } from "@/engine/engine";
import type { EndingTone, L, MissionGraph, RunContext, RunState, SceneDef, SceneView } from "@/engine/types";
import { newId, type User } from "@/lib/auth";
import { HttpError } from "@/lib/http";
import { evaluateAchievements, type AchievementRow } from "./achievements";
import { recordEvent, touchActivity } from "./analytics";

export type MissionRow = typeof missions.$inferSelect;
type EvidenceRow = typeof evidence.$inferSelect;
type RunRow = typeof playerMissions.$inferSelect;

export interface LoadedMission {
  mission: MissionRow;
  graph: MissionGraph;
  evidenceRows: EvidenceRow[];
  sceneRows: (typeof scenes.$inferSelect)[];
}

export function buildGraph(
  mission: Pick<MissionRow, "id" | "startScene">,
  sceneRows: (typeof scenes.$inferSelect)[],
  choiceRows: (typeof sceneChoices.$inferSelect)[],
  evidenceIds: string[],
): MissionGraph {
  const bySceneId = new Map<string, (typeof sceneChoices.$inferSelect)[]>();
  for (const c of choiceRows) {
    const list = bySceneId.get(c.sceneId) ?? [];
    list.push(c);
    bySceneId.set(c.sceneId, list);
  }
  const sceneDefs: Record<string, SceneDef> = {};
  for (const s of sceneRows) {
    const choices = (bySceneId.get(s.id) ?? [])
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((c) => ({
        key: c.key,
        label: c.label,
        requires: c.requires ?? undefined,
        lockedHint: c.lockedHint ?? undefined,
        effects: c.effects ?? undefined,
        next: c.nextSceneKey,
      }));
    sceneDefs[s.key] = {
      key: s.key,
      kind: s.kind,
      title: s.title,
      body: s.body,
      variants: s.variants?.length ? s.variants : undefined,
      characterId: s.characterId ?? undefined,
      hint: s.hint ?? undefined,
      onEnter: s.onEnter ?? undefined,
      choices: choices.length ? choices : undefined,
      routes: s.routes?.length ? s.routes : undefined,
      ending: s.ending ?? undefined,
    };
  }
  return { id: mission.id, startScene: mission.startScene, scenes: sceneDefs, evidenceIds };
}

export async function loadMission(id: string): Promise<LoadedMission | null> {
  const db = getDb();
  const [mission] = await db.select().from(missions).where(eq(missions.id, id)).limit(1);
  if (!mission) return null;
  const [sceneRows, choiceRows, evidenceRows] = await Promise.all([
    db.select().from(scenes).where(eq(scenes.missionId, id)).orderBy(asc(scenes.sortOrder)),
    db.select().from(sceneChoices).where(eq(sceneChoices.missionId, id)),
    db.select().from(evidence).where(eq(evidence.missionId, id)).orderBy(asc(evidence.sortOrder)),
  ]);
  return { mission, graph: buildGraph(mission, sceneRows, choiceRows, evidenceRows.map((e) => e.id)), evidenceRows, sceneRows };
}

async function requirePublished(id: string): Promise<LoadedMission> {
  const loaded = await loadMission(id);
  if (!loaded || loaded.mission.status !== "published") throw new HttpError(404, "mission_not_found", "Mission not found.");
  return loaded;
}

interface History {
  completedIds: Set<string>;
  triumphIds: Set<string>;
  endingsByMission: Map<string, Set<string>>;
  bestTone: Map<string, EndingTone>;
  activeIds: Set<string>;
}

const TONE_RANK: Record<EndingTone, number> = { shadow: 0, bittersweet: 1, triumph: 2 };

async function loadHistory(userId: string): Promise<History> {
  const rows = await getDb()
    .select({ missionId: playerMissions.missionId, status: playerMissions.status, endingKey: playerMissions.endingKey, endingTone: playerMissions.endingTone })
    .from(playerMissions)
    .where(eq(playerMissions.userId, userId));
  const h: History = { completedIds: new Set(), triumphIds: new Set(), endingsByMission: new Map(), bestTone: new Map(), activeIds: new Set() };
  for (const r of rows) {
    if (r.status === "active") h.activeIds.add(r.missionId);
    if (r.status !== "completed" || !r.endingKey) continue;
    h.completedIds.add(r.missionId);
    if (r.endingTone === "triumph") h.triumphIds.add(r.missionId);
    const set = h.endingsByMission.get(r.missionId) ?? new Set<string>();
    set.add(r.endingKey);
    h.endingsByMission.set(r.missionId, set);
    const best = h.bestTone.get(r.missionId);
    if (r.endingTone && (!best || TONE_RANK[r.endingTone] > TONE_RANK[best])) h.bestTone.set(r.missionId, r.endingTone);
  }
  return h;
}

async function runContext(userId: string, mission: MissionRow, history?: History): Promise<RunContext> {
  const h = history ?? (await loadHistory(userId));
  const [ci] = await getDb()
    .select({ userId: checkIns.userId })
    .from(checkIns)
    .where(and(eq(checkIns.userId, userId), eq(checkIns.locationId, mission.locationId)))
    .limit(1);
  const others = (set: Set<string>) => [...set].filter((id) => id !== mission.id).length;
  return { checkedIn: !!ci, completedMissions: others(h.completedIds), triumphs: others(h.triumphIds) };
}

export type MissionProgress = "locked" | "new" | "active" | "completed";

export interface MissionCard {
  id: string;
  chapter: number;
  title: L;
  synopsis: L;
  locationId: string;
  locationName: L;
  artMotif: string;
  difficulty: number;
  durationMin: number;
  clueCount: number;
  endingCount: number;
  requiresCompleted: number;
  progress: MissionProgress;
  endingsFound: number;
  bestTone: EndingTone | null;
}

export async function listMissions(userId: string | null): Promise<MissionCard[]> {
  const db = getDb();
  const rows = await db
    .select({ mission: missions, locationName: locations.name, artMotif: locations.artMotif })
    .from(missions)
    .innerJoin(locations, eq(locations.id, missions.locationId))
    .where(eq(missions.status, "published"))
    .orderBy(asc(missions.chapter));
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.mission.id);
  const [endingScenes, evidenceRows, history] = await Promise.all([
    db.select({ missionId: scenes.missionId }).from(scenes).where(and(inArray(scenes.missionId, ids), eq(scenes.kind, "ending"))),
    db.select({ missionId: evidence.missionId }).from(evidence).where(inArray(evidence.missionId, ids)),
    userId ? loadHistory(userId) : Promise.resolve(null),
  ]);
  const tally = (list: { missionId: string }[]) => {
    const m = new Map<string, number>();
    for (const r of list) m.set(r.missionId, (m.get(r.missionId) ?? 0) + 1);
    return m;
  };
  const endingCounts = tally(endingScenes);
  const clueCounts = tally(evidenceRows);

  return rows.map(({ mission: m, locationName, artMotif }) => {
    const completedOthers = history ? [...history.completedIds].filter((id) => id !== m.id).length : 0;
    let progress: MissionProgress = "new";
    if (history?.activeIds.has(m.id)) progress = "active";
    else if (history?.completedIds.has(m.id)) progress = "completed";
    else if (m.requiresCompleted > completedOthers) progress = "locked";
    return {
      id: m.id,
      chapter: m.chapter,
      title: m.title,
      synopsis: m.synopsis,
      locationId: m.locationId,
      locationName,
      artMotif,
      difficulty: m.difficulty,
      durationMin: m.durationMin,
      clueCount: clueCounts.get(m.id) ?? 0,
      endingCount: endingCounts.get(m.id) ?? 0,
      requiresCompleted: m.requiresCompleted,
      progress,
      endingsFound: history?.endingsByMission.get(m.id)?.size ?? 0,
      bestTone: history?.bestTone.get(m.id) ?? null,
    };
  });
}

export interface CharacterBrief {
  id: string;
  name: string;
  role: L;
  accent: string;
}

export interface MissionDetail extends MissionCard {
  premise: L;
  characters: CharacterBrief[];
  endings: { key: string; title: L; tone: EndingTone; found: boolean }[];
  hasFieldClue: boolean;
  checkedIn: boolean;
  attempts: number;
}

export async function getMissionDetail(id: string, userId: string | null): Promise<MissionDetail | null> {
  const cards = await listMissions(userId);
  const card = cards.find((c) => c.id === id);
  if (!card) return null;
  const loaded = await loadMission(id);
  if (!loaded) return null;
  const db = getDb();
  const chars = loaded.mission.characterIds.length
    ? await db.select({ id: characters.id, name: characters.name, role: characters.role, accent: characters.accent }).from(characters).where(inArray(characters.id, loaded.mission.characterIds))
    : [];
  const history = userId ? await loadHistory(userId) : null;
  const found = history?.endingsByMission.get(id) ?? new Set<string>();
  const ctx = userId ? await runContext(userId, loaded.mission, history ?? undefined) : null;
  const attempts = userId
    ? (await db.select({ id: playerMissions.id }).from(playerMissions).where(and(eq(playerMissions.userId, userId), eq(playerMissions.missionId, id)))).length
    : 0;
  return {
    ...card,
    premise: loaded.mission.premise,
    characters: loaded.mission.characterIds.map((cid) => chars.find((c) => c.id === cid)).filter((c): c is CharacterBrief => !!c),
    // Ending titles stay hidden until found, so the detail page cannot spoil them.
    endings: loaded.sceneRows
      .filter((s) => s.kind === "ending" && s.ending)
      .map((s) => ({ key: s.ending!.key, title: s.ending!.title, tone: s.ending!.tone, found: found.has(s.ending!.key) })),
    hasFieldClue: !!loaded.mission.fieldEvidenceId,
    checkedIn: ctx?.checkedIn ?? false,
    attempts,
  };
}

export interface EvidenceView {
  id: string;
  name: L;
  description: L;
  kind: EvidenceKind;
  factId: string | null;
}

export interface RunView {
  missionId: string;
  missionTitle: L;
  chapter: number;
  locationId: string;
  artMotif: string;
  attempt: number;
  status: RunRow["status"];
  score: number;
  step: number;
  scene: SceneView & { character: CharacterBrief | null };
  /** Who the player can talk to in this scene. */
  speaker: CharacterBrief | null;
  evidence: EvidenceView[];
  totalEvidence: number;
  checkedIn: boolean;
}

const toEvidenceView = (e: EvidenceRow): EvidenceView => ({ id: e.id, name: e.name, description: e.description, kind: e.kind, factId: e.factId });

async function activeRun(userId: string, missionId: string): Promise<RunRow | undefined> {
  const [run] = await getDb()
    .select()
    .from(playerMissions)
    .where(and(eq(playerMissions.userId, userId), eq(playerMissions.missionId, missionId), eq(playerMissions.status, "active")))
    .orderBy(desc(playerMissions.attempt))
    .limit(1);
  return run;
}

async function latestRun(userId: string, missionId: string): Promise<RunRow | undefined> {
  const [run] = await getDb()
    .select()
    .from(playerMissions)
    .where(and(eq(playerMissions.userId, userId), eq(playerMissions.missionId, missionId)))
    .orderBy(desc(playerMissions.attempt))
    .limit(1);
  return run;
}

async function buildRunView(loaded: LoadedMission, run: RunRow, ctx: RunContext): Promise<RunView> {
  const db = getDb();
  const view = viewScene(loaded.graph, run.state, ctx);
  const speakerId = view.characterId ?? loaded.mission.characterIds[0];
  const wanted = [...new Set([view.characterId, speakerId].filter((x): x is string => !!x))];
  const chars = wanted.length
    ? await db.select({ id: characters.id, name: characters.name, role: characters.role, accent: characters.accent }).from(characters).where(inArray(characters.id, wanted))
    : [];
  const [loc] = await db.select({ artMotif: locations.artMotif }).from(locations).where(eq(locations.id, loaded.mission.locationId)).limit(1);
  const held = new Set(run.state.evidence);
  return {
    missionId: loaded.mission.id,
    missionTitle: loaded.mission.title,
    chapter: loaded.mission.chapter,
    locationId: loaded.mission.locationId,
    artMotif: loc?.artMotif ?? "coast",
    attempt: run.attempt,
    status: run.status,
    score: run.state.score,
    step: run.state.path.length,
    scene: { ...view, character: chars.find((c) => c.id === view.characterId) ?? null },
    speaker: chars.find((c) => c.id === speakerId) ?? null,
    evidence: loaded.evidenceRows.filter((e) => held.has(e.id)).map(toEvidenceView),
    totalEvidence: loaded.evidenceRows.length,
    checkedIn: ctx.checkedIn,
  };
}

async function saveEvidence(userId: string, missionId: string, ids: string[]): Promise<void> {
  if (!ids.length) return;
  await getDb()
    .insert(playerEvidence)
    .values(ids.map((evidenceId) => ({ userId, evidenceId, missionId, collectedAt: Date.now() })))
    .onConflictDoNothing();
}

/** Starts a mission, resumes the active run, or (with `restart`) abandons it and begins a new attempt. */
export async function startMission(user: User, missionId: string, opts: { restart?: boolean } = {}): Promise<RunView> {
  const loaded = await requirePublished(missionId);
  const db = getDb();
  const history = await loadHistory(user.id);
  const ctx = await runContext(user.id, loaded.mission, history);
  if (loaded.mission.requiresCompleted > ctx.completedMissions) {
    throw new HttpError(403, "mission_locked", "Complete more missions to unlock this one.", {
      required: loaded.mission.requiresCompleted,
      completed: ctx.completedMissions,
    });
  }

  const existing = await activeRun(user.id, missionId);
  if (existing && !opts.restart) return buildRunView(loaded, existing, ctx);
  if (existing) await db.update(playerMissions).set({ status: "abandoned", updatedAt: Date.now() }).where(eq(playerMissions.id, existing.id));

  const carried = ctx.checkedIn && loaded.mission.fieldEvidenceId ? [loaded.mission.fieldEvidenceId] : [];
  const { state, gained } = startRun(loaded.graph, carried);
  const last = await latestRun(user.id, missionId);
  const now = Date.now();
  const run: RunRow = {
    id: newId(),
    userId: user.id,
    missionId,
    attempt: (last?.attempt ?? 0) + 1,
    status: "active",
    state,
    endingKey: null,
    endingTone: null,
    score: state.score,
    startedAt: now,
    updatedAt: now,
    completedAt: null,
  };
  await db.insert(playerMissions).values(run);
  await saveEvidence(user.id, missionId, [...carried, ...gained]);
  await recordEvent(user, "mission_started", { missionId });
  await touchActivity(user);
  return buildRunView(loaded, run, ctx);
}

/** The active run, or the most recent finished one so the ending screen can be revisited. */
export async function getRun(user: User, missionId: string): Promise<RunView | null> {
  const loaded = await requirePublished(missionId);
  const run = (await activeRun(user.id, missionId)) ?? (await latestRun(user.id, missionId));
  if (!run || run.status === "abandoned") return null;
  if (!loaded.graph.scenes[run.state.scene]) {
    // The scene was removed by an editor after this run began. Fail safe rather than crash.
    throw new HttpError(409, "run_outdated", "This mission was updated. Please restart it.");
  }
  return buildRunView(loaded, run, await runContext(user.id, loaded.mission));
}

export interface ChoiceResult {
  run: RunView;
  gained: EvidenceView[];
  ended: boolean;
  newAchievements: Pick<AchievementRow, "id" | "title" | "description" | "icon">[];
}

/** Applies a choice. All validation happens here, against the canonical graph in the database. */
export async function makeChoice(user: User, missionId: string, choiceKey: string): Promise<ChoiceResult> {
  const loaded = await requirePublished(missionId);
  const run = await activeRun(user.id, missionId);
  if (!run) throw new HttpError(409, "no_active_run", "Start the mission first.");
  if (!loaded.graph.scenes[run.state.scene]) throw new HttpError(409, "run_outdated", "This mission was updated. Please restart it.");

  const ctx = await runContext(user.id, loaded.mission);
  const { state, gained, ended } = choose(loaded.graph, run.state, choiceKey, ctx);
  const now = Date.now();
  const endingScene = ended ? loaded.graph.scenes[state.scene] : undefined;
  const updated: RunRow = {
    ...run,
    state,
    score: state.score,
    updatedAt: now,
    status: ended ? "completed" : "active",
    endingKey: ended ? (state.endingKey ?? null) : null,
    endingTone: ended ? (endingScene?.ending?.tone ?? null) : null,
    completedAt: ended ? now : null,
  };
  await getDb()
    .update(playerMissions)
    .set({ state: updated.state, score: updated.score, updatedAt: now, status: updated.status, endingKey: updated.endingKey, endingTone: updated.endingTone, completedAt: updated.completedAt })
    .where(eq(playerMissions.id, run.id));
  await saveEvidence(user.id, missionId, gained);
  if (ended) await recordEvent(user, "mission_completed", { missionId, detail: state.endingKey });
  await touchActivity(user);
  const newAchievements = (await evaluateAchievements(user.id)).map(({ id, title, description, icon }) => ({ id, title, description, icon }));

  return {
    run: await buildRunView(loaded, updated, ctx),
    gained: loaded.evidenceRows.filter((e) => gained.includes(e.id)).map(toEvidenceView),
    ended,
    newAchievements,
  };
}

/**
 * Called after a check-in: grants the on-site field note of every mission at that
 * location, both to the journal and to any run in progress.
 */
export async function grantFieldEvidence(userId: string, locationId: string): Promise<EvidenceView[]> {
  const db = getDb();
  const here = await db.select().from(missions).where(and(eq(missions.locationId, locationId), eq(missions.status, "published")));
  const granted: EvidenceView[] = [];
  for (const mission of here) {
    if (!mission.fieldEvidenceId) continue;
    const [row] = await db.select().from(evidence).where(eq(evidence.id, mission.fieldEvidenceId)).limit(1);
    if (!row) continue;
    const [already] = await db
      .select({ id: playerEvidence.evidenceId })
      .from(playerEvidence)
      .where(and(eq(playerEvidence.userId, userId), eq(playerEvidence.evidenceId, row.id)))
      .limit(1);
    await saveEvidence(userId, mission.id, [row.id]);
    if (!already) granted.push(toEvidenceView(row));
    const run = await activeRun(userId, mission.id);
    if (run) {
      const loaded = await loadMission(mission.id);
      if (loaded) {
        const state: RunState = grantExternalEvidence(loaded.graph, run.state, row.id);
        if (state !== run.state) await db.update(playerMissions).set({ state, updatedAt: Date.now() }).where(eq(playerMissions.id, run.id));
      }
    }
  }
  return granted;
}

/** The mission the player should pick up next: an active one, else the first unplayed unlocked one. */
export async function nextMission(userId: string | null): Promise<MissionCard | null> {
  const cards = await listMissions(userId);
  return cards.find((c) => c.progress === "active") ?? cards.find((c) => c.progress === "new") ?? null;
}
