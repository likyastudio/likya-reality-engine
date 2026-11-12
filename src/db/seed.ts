import { randomBytes, randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { achievements as achievementDefs, characters as characterDefs } from "@/content/characters";
import { missionDefs } from "@/content/missions";
import { ACCESSED_ON, locations as locationDefs, routeGuides, sources as sourceDefs } from "@/content/world";
import { hashPassword } from "@/lib/password";
import { getDb } from "./client";
import {
  achievements,
  characters,
  evidence,
  evidenceLinks,
  historicalFacts,
  historicalSources,
  locations,
  missions,
  routes,
  sceneChoices,
  scenes,
  users,
} from "./schema";

export interface SeedOptions {
  quiet?: boolean;
  /** Overwrite existing built-in content with the versions in src/content. */
  force?: boolean;
}

function chunk<T>(items: T[], size = 40): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

/**
 * Loads the Antalya Edition content. Idempotent: existing rows are left alone
 * (so editorial changes made in the admin studio survive) unless `force` is set.
 */
export async function seedDatabase(opts: SeedOptions = {}): Promise<{ created: Record<string, number> }> {
  const db = getDb();
  const now = Date.now();
  const log = (msg: string) => !opts.quiet && console.log(msg);
  const created: Record<string, number> = {};
  const count = (key: string, n: number) => (created[key] = (created[key] ?? 0) + n);

  const existing = async (table: typeof locations | typeof missions | typeof characters | typeof achievements | typeof routes | typeof historicalSources) =>
    new Set((await db.select({ id: table.id }).from(table)).map((r) => r.id));

  /* Sources */
  const haveSources = await existing(historicalSources);
  for (const s of sourceDefs) {
    const row = { ...s, note: s.note ?? null, accessedOn: ACCESSED_ON, updatedAt: now };
    if (haveSources.has(s.id)) {
      if (opts.force) await db.update(historicalSources).set(row).where(eq(historicalSources.id, s.id));
      continue;
    }
    await db.insert(historicalSources).values(row);
    count("sources", 1);
  }

  /* Locations + facts */
  const haveLocations = await existing(locations);
  for (const [i, l] of locationDefs.entries()) {
    const { facts, ...rest } = l;
    const row = {
      ...rest,
      closureNote: l.closureNote ?? null,
      officialUrl: l.officialUrl ?? null,
      qrEnabled: !!l.qrEnabled,
      status: "published" as const,
      sortOrder: i,
      updatedAt: now,
    };
    if (haveLocations.has(l.id)) {
      if (!opts.force) continue;
      await db.update(locations).set(row).where(eq(locations.id, l.id));
      await db.delete(historicalFacts).where(eq(historicalFacts.locationId, l.id));
    } else {
      await db.insert(locations).values({ ...row, qrToken: l.qrEnabled ? randomBytes(9).toString("base64url") : null });
      count("locations", 1);
    }
    await db.insert(historicalFacts).values(
      facts.map((f, j) => ({
        id: f.id,
        locationId: l.id,
        sourceId: f.sourceId,
        statement: f.statement,
        period: f.period ?? null,
        status: "published" as const,
        sortOrder: j,
        updatedAt: now,
      })),
    );
    count("facts", facts.length);
  }

  /* Route guides */
  const haveRoutes = await existing(routes);
  for (const [i, r] of routeGuides.entries()) {
    const row = { ...r, status: "published" as const, sortOrder: i, updatedAt: now };
    if (haveRoutes.has(r.id)) {
      if (opts.force) await db.update(routes).set(row).where(eq(routes.id, r.id));
      continue;
    }
    await db.insert(routes).values(row);
    count("routes", 1);
  }

  /* Characters */
  const haveCharacters = await existing(characters);
  for (const [i, c] of characterDefs.entries()) {
    const row = { ...c, status: "published" as const, sortOrder: i, updatedAt: now };
    if (haveCharacters.has(c.id)) {
      if (opts.force) await db.update(characters).set(row).where(eq(characters.id, c.id));
      continue;
    }
    await db.insert(characters).values(row);
    count("characters", 1);
  }

  /* Missions, scenes, branches, evidence, links */
  const haveMissions = await existing(missions);
  for (const m of missionDefs) {
    if (haveMissions.has(m.id)) {
      if (!opts.force) continue;
      await db.delete(missions).where(eq(missions.id, m.id)); // cascades to scenes, choices, evidence, links
    }
    await db.insert(missions).values({
      id: m.id,
      chapter: m.chapter,
      title: m.title,
      synopsis: m.synopsis,
      premise: m.premise,
      locationId: m.locationId,
      characterIds: m.characterIds,
      difficulty: m.difficulty,
      durationMin: m.durationMin,
      startScene: m.startScene,
      fieldEvidenceId: m.fieldEvidenceId,
      requiresCompleted: m.requiresCompleted ?? 0,
      status: "published",
      version: 1,
      updatedAt: now,
    });
    count("missions", 1);

    for (const part of chunk(m.evidence)) {
      await db.insert(evidence).values(
        part.map((e) => ({
          id: e.id,
          missionId: m.id,
          name: e.name,
          description: e.description,
          kind: e.kind,
          factId: e.factId ?? null,
          sortOrder: m.evidence.indexOf(e),
          updatedAt: now,
        })),
      );
    }
    count("evidence", m.evidence.length);

    if (m.links.length) {
      await db.insert(evidenceLinks).values(
        m.links.map((l) => ({ id: randomUUID(), missionId: m.id, fromEvidenceId: l.a, toEvidenceId: l.b, relation: l.relation })),
      );
    }

    for (const part of chunk(m.scenes, 20)) {
      await db.insert(scenes).values(
        part.map((s) => ({
          id: `${m.id}:${s.key}`,
          missionId: m.id,
          key: s.key,
          kind: s.kind,
          title: s.title,
          body: s.body,
          variants: s.variants ?? [],
          characterId: s.characterId ?? null,
          hint: s.hint ?? null,
          onEnter: s.onEnter ?? null,
          routes: s.routes ?? [],
          ending: s.ending ?? null,
          sortOrder: m.scenes.indexOf(s),
          updatedAt: now,
        })),
      );
    }
    count("scenes", m.scenes.length);

    const choiceRows = m.scenes.flatMap((s) =>
      (s.choices ?? []).map((c, i) => ({
        id: `${m.id}:${s.key}:${c.key}`,
        sceneId: `${m.id}:${s.key}`,
        missionId: m.id,
        key: c.key,
        label: c.label,
        requires: c.requires ?? null,
        lockedHint: c.lockedHint ?? null,
        effects: c.effects ?? null,
        nextSceneKey: c.next,
        sortOrder: i,
      })),
    );
    for (const part of chunk(choiceRows)) await db.insert(sceneChoices).values(part);
    count("branches", choiceRows.length);
  }

  /* Achievements */
  const haveAchievements = await existing(achievements);
  for (const [i, a] of achievementDefs.entries()) {
    const row = { ...a, sortOrder: i, updatedAt: now };
    if (haveAchievements.has(a.id)) {
      if (opts.force) await db.update(achievements).set(row).where(eq(achievements.id, a.id));
      continue;
    }
    await db.insert(achievements).values(row);
    count("achievements", 1);
  }

  /* Bootstrap admin, only from environment. No default credentials exist. */
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    const found = await db.select({ id: users.id }).from(users).where(eq(users.email, adminEmail)).limit(1);
    if (found.length === 0) {
      if (adminPassword.length < 10) throw new Error("ADMIN_PASSWORD must be at least 10 characters.");
      await db.insert(users).values({
        id: randomUUID(),
        email: adminEmail,
        displayName: process.env.ADMIN_NAME?.trim() || "Admin",
        passwordHash: await hashPassword(adminPassword),
        role: "admin",
        isGuest: false,
        locale: "tr",
        prefs: {},
        createdAt: now,
        lastActiveAt: now,
      });
      count("admins", 1);
      log(`Admin account created for ${adminEmail}.`);
    }
  } else {
    log("No ADMIN_EMAIL / ADMIN_PASSWORD set: skipped creating an admin account.");
  }

  log(`Seed complete: ${JSON.stringify(created)}`);
  return { created };
}
