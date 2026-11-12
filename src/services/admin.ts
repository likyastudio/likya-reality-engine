/* eslint-disable @typescript-eslint/no-explicit-any -- generic CRUD over heterogeneous Drizzle tables */
import { randomBytes } from "node:crypto";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import type { SQLiteTable } from "drizzle-orm/sqlite-core";
import { getDb } from "@/db/client";
import {
  achievements,
  characters,
  contentRevisions,
  evidence,
  historicalFacts,
  historicalSources,
  locations,
  missions,
  routes,
  sceneChoices,
  scenes,
  translations,
  users,
  type Role,
} from "@/db/schema";
import { validateGraph, type GraphReport } from "@/engine/validate";
import { destroyAllSessions, newId, type User } from "@/lib/auth";
import { HttpError } from "@/lib/http";
import { adminSchemas, type AdminResource } from "@/lib/validation";
import { buildGraph, loadMission } from "./missions";

const TABLES: Record<AdminResource, SQLiteTable> = {
  locations,
  sources: historicalSources,
  facts: historicalFacts,
  characters,
  missions,
  scenes,
  evidence,
  routes,
  achievements,
  translations,
};

export const ADMIN_RESOURCES = Object.keys(TABLES) as AdminResource[];

export function assertResource(name: string): AdminResource {
  if (!(ADMIN_RESOURCES as string[]).includes(name)) throw new HttpError(404, "unknown_resource", `Unknown resource "${name}".`);
  return name as AdminResource;
}

const col = (resource: AdminResource, name: string) => (TABLES[resource] as any)[name];

function rowId(resource: AdminResource, data: any): string {
  if (resource === "scenes") return `${data.missionId}:${data.key}`;
  if (resource === "translations") return `${data.key}:${data.locale}`;
  return data.id;
}

function whereId(resource: AdminResource, id: string) {
  if (resource === "translations") {
    const idx = id.lastIndexOf(":");
    return and(eq(translations.key, id.slice(0, idx)), eq(translations.locale, id.slice(idx + 1) as "tr" | "en"));
  }
  return eq(col(resource, "id"), id);
}

async function exists(table: SQLiteTable, id: string): Promise<boolean> {
  const rows = await getDb().select({ id: (table as any).id }).from(table).where(eq((table as any).id, id)).limit(1);
  return rows.length > 0;
}

async function withChoices(scene: any) {
  const choices = await getDb().select().from(sceneChoices).where(eq(sceneChoices.sceneId, scene.id)).orderBy(asc(sceneChoices.sortOrder));
  return {
    ...scene,
    choices: choices.map((c) => ({ key: c.key, label: c.label, requires: c.requires, lockedHint: c.lockedHint, effects: c.effects, next: c.nextSceneKey })),
  };
}

export async function listResource(resource: AdminResource, filter: { missionId?: string; locationId?: string } = {}): Promise<any[]> {
  const db = getDb();
  const table = TABLES[resource];
  let rows: any[];
  if (filter.missionId && (resource === "scenes" || resource === "evidence")) {
    rows = await db.select().from(table).where(eq(col(resource, "missionId"), filter.missionId));
  } else if (filter.locationId && resource === "facts") {
    rows = await db.select().from(table).where(eq(historicalFacts.locationId, filter.locationId));
  } else {
    rows = await db.select().from(table);
  }
  const order = (r: any) => r.chapter ?? r.sortOrder ?? 0;
  rows.sort((a, b) => order(a) - order(b) || String(rowId(resource, a)).localeCompare(String(rowId(resource, b))));
  return rows.map((r) => ({ ...r, _id: rowId(resource, r), qrToken: undefined }));
}

export async function getResource(resource: AdminResource, id: string): Promise<any> {
  const [row] = await getDb().select().from(TABLES[resource]).where(whereId(resource, id)).limit(1);
  if (!row) throw new HttpError(404, "not_found", "Record not found.");
  const full = resource === "scenes" ? await withChoices(row) : row;
  return { ...full, _id: rowId(resource, row), qrToken: undefined };
}

async function recordRevision(resource: AdminResource, id: string, action: (typeof contentRevisions.$inferInsert)["action"], snapshot: unknown, author: User) {
  await getDb().insert(contentRevisions).values({ id: newId(), entityType: resource, entityId: id, action, snapshot, authorId: author.id, createdAt: Date.now() });
}

async function assertReferences(resource: AdminResource, data: any): Promise<void> {
  const missing = (what: string) => new HttpError(422, "invalid_reference", `${what} does not exist.`);
  if (resource === "facts") {
    if (!(await exists(locations, data.locationId))) throw missing(`Location "${data.locationId}"`);
    if (!(await exists(historicalSources, data.sourceId))) throw missing(`Source "${data.sourceId}"`);
  }
  if (resource === "missions") {
    if (!(await exists(locations, data.locationId))) throw missing(`Location "${data.locationId}"`);
    for (const c of data.characterIds) if (!(await exists(characters, c))) throw missing(`Character "${c}"`);
  }
  if (resource === "scenes" || resource === "evidence") {
    if (!(await exists(missions, data.missionId))) throw missing(`Mission "${data.missionId}"`);
  }
  if (resource === "scenes" && data.characterId && !(await exists(characters, data.characterId))) throw missing(`Character "${data.characterId}"`);
  if (resource === "evidence" && data.factId && !(await exists(historicalFacts, data.factId))) throw missing(`Fact "${data.factId}"`);
  if (resource === "routes") {
    for (const l of data.locationIds) if (!(await exists(locations, l))) throw missing(`Location "${l}"`);
  }
}

/** Validates the mission as it would look with one scene replaced or removed. */
async function prospectiveReport(missionId: string, change: { upsert?: any; removeKey?: string }): Promise<{ report: GraphReport; published: boolean }> {
  const loaded = await loadMission(missionId);
  if (!loaded) throw new HttpError(404, "not_found", "Mission not found.");
  const graph = { ...loaded.graph, scenes: { ...loaded.graph.scenes } };
  if (change.removeKey) delete graph.scenes[change.removeKey];
  if (change.upsert) {
    const s = change.upsert;
    graph.scenes[s.key] = {
      key: s.key,
      kind: s.kind,
      title: s.title,
      body: s.body,
      variants: s.variants?.length ? s.variants : undefined,
      characterId: s.characterId ?? undefined,
      hint: s.hint ?? undefined,
      onEnter: s.onEnter ?? undefined,
      routes: s.routes?.length ? s.routes : undefined,
      ending: s.ending ?? undefined,
      choices: s.choices?.length ? s.choices.map((c: any) => ({ ...c, requires: c.requires ?? undefined, effects: c.effects ?? undefined, lockedHint: c.lockedHint ?? undefined })) : undefined,
    };
  }
  return { report: validateGraph(graph, { fieldEvidenceId: loaded.mission.fieldEvidenceId }), published: loaded.mission.status === "published" };
}

export async function validateMission(missionId: string): Promise<GraphReport> {
  return (await prospectiveReport(missionId, {})).report;
}

function invalidGraph(report: GraphReport): HttpError {
  return new HttpError(422, "invalid_graph", "This change would break a published mission. Unpublish it first or fix the story graph.", { errors: report.errors });
}

/** Creates (`id === null`) or updates a record, validating input, references and story integrity. */
export async function saveResource(resource: AdminResource, id: string | null, input: unknown, author: User, action: "create" | "update" | "restore" = id ? "update" : "create"): Promise<any> {
  const db = getDb();
  const data: any = adminSchemas[resource].parse(input);
  const newRowId = rowId(resource, data);
  if (id !== null && id !== newRowId) throw new HttpError(422, "id_immutable", "The identifier of a record cannot be changed.");
  const [current] = await db.select().from(TABLES[resource]).where(whereId(resource, newRowId)).limit(1);
  if (id === null && current && action === "create") throw new HttpError(409, "already_exists", "A record with this identifier already exists.");
  if (id !== null && !current && action === "update") throw new HttpError(404, "not_found", "Record not found.");
  await assertReferences(resource, data);
  const now = Date.now();

  if (resource === "scenes") {
    const { report, published } = await prospectiveReport(data.missionId, { upsert: data });
    if (published && !report.ok) throw invalidGraph(report);
    const { choices, ...scene } = data;
    const row = { ...scene, id: newRowId, variants: scene.variants ?? [], routes: scene.routes ?? [], characterId: scene.characterId ?? null, hint: scene.hint ?? null, onEnter: scene.onEnter ?? null, ending: scene.ending ?? null, updatedAt: now };
    await db.transaction(async (tx) => {
      if (current) await tx.update(scenes).set(row).where(eq(scenes.id, newRowId));
      else await tx.insert(scenes).values(row);
      await tx.delete(sceneChoices).where(eq(sceneChoices.sceneId, newRowId));
      if (choices.length) {
        await tx.insert(sceneChoices).values(
          choices.map((c: any, i: number) => ({
            id: `${newRowId}:${c.key}`,
            sceneId: newRowId,
            missionId: data.missionId,
            key: c.key,
            label: c.label,
            requires: c.requires ?? null,
            lockedHint: c.lockedHint ?? null,
            effects: c.effects ?? null,
            nextSceneKey: c.next,
            sortOrder: i,
          })),
        );
      }
      await tx.update(missions).set({ updatedAt: now }).where(eq(missions.id, data.missionId));
    });
    await recordRevision(resource, newRowId, action, data, author);
    return getResource(resource, newRowId);
  }

  const row: any = { ...data };
  row.updatedAt = now;
  if (resource === "locations") {
    row.closureNote = data.closureNote?.tr || data.closureNote?.en ? data.closureNote : null;
    row.officialUrl = data.officialUrl ?? null;
    row.qrToken = (current as any)?.qrToken ?? (data.qrEnabled ? randomBytes(9).toString("base64url") : null);
  }
  if (resource === "missions") {
    row.version = ((current as any)?.version ?? 0) + 1;
    row.fieldEvidenceId = data.fieldEvidenceId || null;
    if (data.status === "published") {
      if (!current) throw new HttpError(422, "invalid_graph", "Create the mission as a draft, add its scenes, then publish.");
      const report = await validateMission(newRowId);
      const loaded = await loadMission(newRowId);
      if (!report.ok || !loaded?.graph.scenes[data.startScene]) {
        throw new HttpError(422, "invalid_graph", "This mission cannot be published until its story graph is valid.", { errors: report.errors.length ? report.errors : [`Start scene "${data.startScene}" does not exist.`] });
      }
    }
  }
  if (resource === "sources") row.note = data.note ?? null;
  if (resource === "facts") row.period = data.period ?? null;
  if (resource === "evidence") row.factId = data.factId || null;

  if (current) await db.update(TABLES[resource]).set(row).where(whereId(resource, newRowId));
  else await db.insert(TABLES[resource]).values(row);
  await recordRevision(resource, newRowId, action, data, author);
  if (resource === "translations") invalidateTranslationCache();
  return getResource(resource, newRowId);
}

export async function deleteResource(resource: AdminResource, id: string, author: User): Promise<void> {
  const db = getDb();
  const current = await getResource(resource, id);
  const refuse = (message: string) => new HttpError(409, "in_use", message);

  if (resource === "locations" && (await db.select({ id: missions.id }).from(missions).where(eq(missions.locationId, id)).limit(1)).length) {
    throw refuse("A mission still takes place at this location.");
  }
  if (resource === "sources" && (await db.select({ id: historicalFacts.id }).from(historicalFacts).where(eq(historicalFacts.sourceId, id)).limit(1)).length) {
    throw refuse("Historical facts still cite this source.");
  }
  if (resource === "characters" && (await db.select({ id: scenes.id }).from(scenes).where(eq(scenes.characterId, id)).limit(1)).length) {
    throw refuse("Scenes still feature this character.");
  }
  if (resource === "missions" && current.status === "published") throw refuse("Unpublish the mission before deleting it.");
  if (resource === "scenes") {
    const { report, published } = await prospectiveReport(current.missionId, { removeKey: current.key });
    if (published && !report.ok) throw invalidGraph(report);
  }
  if (resource === "evidence") {
    const loaded = await loadMission(current.missionId);
    if (loaded?.mission.status === "published") {
      const graph = { ...loaded.graph, evidenceIds: loaded.graph.evidenceIds.filter((e) => e !== id) };
      const report = validateGraph(graph, { fieldEvidenceId: loaded.mission.fieldEvidenceId });
      if (!report.ok) throw invalidGraph(report);
    }
  }

  await db.delete(TABLES[resource]).where(whereId(resource, id));
  await recordRevision(resource, id, "delete", { ...current, _id: undefined }, author);
  if (resource === "translations") invalidateTranslationCache();
}

/** Publishes or unpublishes a record. Missions must pass graph validation to be published. */
export async function setStatus(resource: AdminResource, id: string, status: "draft" | "published", author: User): Promise<any> {
  if (!["locations", "facts", "characters", "missions", "routes"].includes(resource)) throw new HttpError(400, "no_status", "This resource has no publication state.");
  const db = getDb();
  await getResource(resource, id);
  if (resource === "missions" && status === "published") {
    const report = await validateMission(id);
    if (!report.ok) throw new HttpError(422, "invalid_graph", "This mission cannot be published until its story graph is valid.", { errors: report.errors });
  }
  if (resource === "locations" && status === "draft") {
    const live = await db.select({ id: missions.id }).from(missions).where(and(eq(missions.locationId, id), eq(missions.status, "published"))).limit(1);
    if (live.length) throw new HttpError(409, "in_use", "A published mission takes place here. Unpublish that mission first.");
  }
  await db.update(TABLES[resource]).set({ status, updatedAt: Date.now() } as any).where(whereId(resource, id));
  await recordRevision(resource, id, status === "published" ? "publish" : "unpublish", { status }, author);
  return getResource(resource, id);
}

export async function listRevisions(resource: AdminResource, id: string) {
  const rows = await getDb()
    .select({ rev: contentRevisions, author: users.displayName })
    .from(contentRevisions)
    .leftJoin(users, eq(users.id, contentRevisions.authorId))
    .where(and(eq(contentRevisions.entityType, resource), eq(contentRevisions.entityId, id)))
    .orderBy(desc(contentRevisions.createdAt))
    .limit(30);
  return rows.map(({ rev, author }) => ({ id: rev.id, action: rev.action, createdAt: rev.createdAt, author: author ?? "—", restorable: ["create", "update", "restore", "delete"].includes(rev.action) }));
}

export async function restoreRevision(revisionId: string, author: User): Promise<any> {
  const [rev] = await getDb().select().from(contentRevisions).where(eq(contentRevisions.id, revisionId)).limit(1);
  if (!rev) throw new HttpError(404, "not_found", "Revision not found.");
  if (rev.action === "publish" || rev.action === "unpublish") throw new HttpError(400, "not_restorable", "Status changes cannot be restored; set the status directly.");
  const resource = assertResource(rev.entityType);
  const snapshot: any = { ...(rev.snapshot as object) };
  delete snapshot._id;
  delete snapshot.updatedAt;
  delete snapshot.version;
  delete snapshot.qrToken;
  return saveResource(resource, null, snapshot, author, "restore");
}

/* ───────────── Users ───────────── */

export async function listUsers() {
  const rows = await getDb().select().from(users).orderBy(desc(users.lastActiveAt)).limit(500);
  return rows.map((u) => ({
    id: u.id,
    displayName: u.displayName,
    email: u.email,
    role: u.role,
    isGuest: u.isGuest,
    createdAt: u.createdAt,
    lastActiveAt: u.lastActiveAt,
    disabled: !!u.disabledAt,
  }));
}

async function assertNotLastAdmin(targetId: string) {
  const admins = await getDb().select({ id: users.id, disabledAt: users.disabledAt }).from(users).where(eq(users.role, "admin"));
  const active = admins.filter((a) => !a.disabledAt && a.id !== targetId);
  if (active.length === 0) throw new HttpError(409, "last_admin", "There must always be at least one active admin.");
}

export async function updateUser(actor: User, targetId: string, patch: { role?: Role; disabled?: boolean }) {
  const db = getDb();
  const [target] = await db.select().from(users).where(eq(users.id, targetId)).limit(1);
  if (!target) throw new HttpError(404, "not_found", "User not found.");
  if (target.id === actor.id) throw new HttpError(409, "self_change", "You cannot change your own role or disable yourself.");
  if (target.role === "admin" && (patch.disabled || (patch.role && patch.role !== "admin"))) await assertNotLastAdmin(target.id);
  if (patch.role && patch.role !== "player" && target.isGuest) throw new HttpError(409, "guest_role", "Guest accounts cannot be given staff roles.");
  const set: Partial<typeof users.$inferInsert> = {};
  if (patch.role) set.role = patch.role;
  if (patch.disabled !== undefined) set.disabledAt = patch.disabled ? Date.now() : null;
  await db.update(users).set(set).where(eq(users.id, targetId));
  if (patch.disabled) await destroyAllSessions(targetId);
  return (await listUsers()).find((u) => u.id === targetId);
}

export async function deleteUser(actor: User, targetId: string): Promise<void> {
  const db = getDb();
  const [target] = await db.select().from(users).where(eq(users.id, targetId)).limit(1);
  if (!target) throw new HttpError(404, "not_found", "User not found.");
  if (target.id === actor.id) throw new HttpError(409, "self_change", "Delete your own account from Settings.");
  if (target.role === "admin") await assertNotLastAdmin(target.id);
  await db.delete(users).where(eq(users.id, targetId));
}

/* ───────────── Interface string overrides ───────────── */

let translationCache: { at: number; data: Record<"tr" | "en", Record<string, string>> } | null = null;

export function invalidateTranslationCache(): void {
  translationCache = null;
}

export async function getTranslationOverrides(): Promise<Record<"tr" | "en", Record<string, string>>> {
  if (translationCache && Date.now() - translationCache.at < 30_000) return translationCache.data;
  const data: Record<"tr" | "en", Record<string, string>> = { tr: {}, en: {} };
  try {
    for (const row of await getDb().select().from(translations)) data[row.locale][row.key] = row.value;
  } catch (err) {
    console.error("[i18n] could not load overrides", err);
  }
  translationCache = { at: Date.now(), data };
  return data;
}

export async function countsForDashboard() {
  const db = getDb();
  const n = async (t: SQLiteTable) => (await db.select({ id: (t as any).id ?? (t as any).key }).from(t)).length;
  const drafts = await db.select({ id: missions.id }).from(missions).where(eq(missions.status, "draft"));
  const facts = await db.select({ id: historicalFacts.id, sourceId: historicalFacts.sourceId }).from(historicalFacts);
  const indirect = await db.select({ id: historicalSources.id }).from(historicalSources).where(eq(historicalSources.verification, "indirect"));
  const indirectIds = indirect.map((s) => s.id);
  return {
    locations: await n(locations),
    missions: await n(missions),
    draftMissions: drafts.length,
    scenes: await n(scenes),
    characters: await n(characters),
    facts: facts.length,
    indirectFacts: indirectIds.length ? (await db.select({ id: historicalFacts.id }).from(historicalFacts).where(inArray(historicalFacts.sourceId, indirectIds))).length : 0,
    sources: await n(historicalSources),
  };
}

export { buildGraph };
