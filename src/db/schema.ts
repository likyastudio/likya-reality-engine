import { index, integer, primaryKey, real, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import type { Condition, Effects, EndingTone, L, RouteDef, RunState, SceneKind } from "@/engine/types";

export type Role = "player" | "editor" | "admin";
export type ContentStatus = "draft" | "published";
export type CheckInMethod = "geo" | "manual" | "qr";
export type EvidenceKind = "object" | "document" | "testimony" | "observation" | "photo";
export type LocationCategory = "ancient-city" | "monument" | "old-town" | "harbor" | "museum" | "nature";

export interface UserPrefs {
  reducedMotion?: boolean;
  highContrast?: boolean;
  textScale?: "normal" | "large" | "xlarge";
  analyticsOptOut?: boolean;
}

export interface CharacterTopic {
  id: string;
  keywords: { tr: string[]; en: string[] };
  /** Evidence the player must hold before the character will discuss this. */
  requiresEvidence?: string[];
  answer: L;
  /** Words that must never appear in a reply while this topic is still locked. */
  secretTerms?: string[];
}

export interface AchievementRule {
  type:
    | "missions_completed"
    | "triumphs"
    | "endings_discovered"
    | "evidence_collected"
    | "check_ins"
    | "locations_saved"
    | "mission_completed";
  count?: number;
  missionId?: string;
}

const json = <T>(name: string) => text(name, { mode: "json" }).$type<T>();

/* ───────────── Identity ───────────── */

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  email: text("email").unique(),
  displayName: text("display_name").notNull(),
  passwordHash: text("password_hash"),
  role: text("role").$type<Role>().notNull().default("player"),
  isGuest: integer("is_guest", { mode: "boolean" }).notNull().default(false),
  locale: text("locale").$type<"tr" | "en">().notNull().default("tr"),
  prefs: json<UserPrefs>("prefs").notNull().default({}),
  createdAt: integer("created_at").notNull(),
  lastActiveAt: integer("last_active_at").notNull(),
  disabledAt: integer("disabled_at"),
});

export const sessions = sqliteTable(
  "sessions",
  {
    /** SHA-256 of the session token; the raw token only ever lives in the cookie. */
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    createdAt: integer("created_at").notNull(),
    expiresAt: integer("expires_at").notNull(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

/* ───────────── World: places & verified history ───────────── */

export const locations = sqliteTable("locations", {
  id: text("id").primaryKey(),
  name: json<L>("name").notNull(),
  summary: json<L>("summary").notNull(),
  description: json<L>("description").notNull(),
  category: text("category").$type<LocationCategory>().notNull(),
  district: text("district").notNull(),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  geofenceRadiusM: integer("geofence_radius_m").notNull().default(250),
  accessInfo: json<L>("access_info").notNull(),
  safetyNotes: json<L>("safety_notes").notNull(),
  ticketed: integer("ticketed", { mode: "boolean" }).notNull().default(false),
  /** Set when the venue is known to be closed; players get the remote alternative. */
  closureNote: json<L>("closure_note"),
  officialUrl: text("official_url"),
  artMotif: text("art_motif").notNull().default("coast"),
  /** Optional QR check-in. Only enabled for approved, safe, public spots. */
  qrEnabled: integer("qr_enabled", { mode: "boolean" }).notNull().default(false),
  qrToken: text("qr_token").unique(),
  status: text("status").$type<ContentStatus>().notNull().default("draft"),
  sortOrder: integer("sort_order").notNull().default(0),
  updatedAt: integer("updated_at").notNull(),
});

export const routes = sqliteTable("routes", {
  id: text("id").primaryKey(),
  name: json<L>("name").notNull(),
  description: json<L>("description").notNull(),
  mode: text("mode").$type<"walk" | "drive">().notNull(),
  locationIds: json<string[]>("location_ids").notNull(),
  safetyNote: json<L>("safety_note").notNull(),
  status: text("status").$type<ContentStatus>().notNull().default("draft"),
  sortOrder: integer("sort_order").notNull().default(0),
  updatedAt: integer("updated_at").notNull(),
});

export const historicalSources = sqliteTable("historical_sources", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  publisher: text("publisher").notNull(),
  url: text("url").notNull(),
  /** ISO date the source was consulted. */
  accessedOn: text("accessed_on").notNull(),
  /** "direct" = page read by the editor; "indirect" = confirmed through a secondary listing. */
  verification: text("verification").$type<"direct" | "indirect">().notNull().default("direct"),
  note: text("note"),
  updatedAt: integer("updated_at").notNull(),
});

export const historicalFacts = sqliteTable(
  "historical_facts",
  {
    id: text("id").primaryKey(),
    locationId: text("location_id").notNull().references(() => locations.id, { onDelete: "cascade" }),
    sourceId: text("source_id").notNull().references(() => historicalSources.id),
    statement: json<L>("statement").notNull(),
    period: text("period"),
    status: text("status").$type<ContentStatus>().notNull().default("draft"),
    sortOrder: integer("sort_order").notNull().default(0),
    updatedAt: integer("updated_at").notNull(),
  },
  (t) => [index("facts_location_idx").on(t.locationId)],
);

/* ───────────── Fiction: characters, missions, scenes, branches, evidence ───────────── */

export const characters = sqliteTable("characters", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  role: json<L>("role").notNull(),
  bio: json<L>("bio").notNull(),
  /** Personality and speech style, used verbatim in the AI system prompt. */
  persona: text("persona").notNull(),
  voice: json<L>("voice").notNull(),
  /** What the character does not know or will not discuss. */
  boundaries: json<L>("boundaries").notNull(),
  topics: json<CharacterTopic[]>("topics").notNull().default([]),
  deflections: json<{ tr: string[]; en: string[] }>("deflections").notNull(),
  accent: text("accent").notNull().default("#c9a45c"),
  status: text("status").$type<ContentStatus>().notNull().default("draft"),
  sortOrder: integer("sort_order").notNull().default(0),
  updatedAt: integer("updated_at").notNull(),
});

export const missions = sqliteTable("missions", {
  id: text("id").primaryKey(),
  chapter: integer("chapter").notNull(),
  title: json<L>("title").notNull(),
  synopsis: json<L>("synopsis").notNull(),
  /** The fictional premise, always presented to players as fiction. */
  premise: json<L>("premise").notNull(),
  locationId: text("location_id").notNull().references(() => locations.id),
  characterIds: json<string[]>("character_ids").notNull().default([]),
  difficulty: integer("difficulty").notNull().default(1),
  durationMin: integer("duration_min").notNull().default(20),
  startScene: text("start_scene").notNull(),
  /** Evidence granted by an on-site check-in; the mission stays fully playable without it. */
  fieldEvidenceId: text("field_evidence_id"),
  /** Number of other missions that must be completed before this one unlocks. */
  requiresCompleted: integer("requires_completed").notNull().default(0),
  status: text("status").$type<ContentStatus>().notNull().default("draft"),
  version: integer("version").notNull().default(1),
  updatedAt: integer("updated_at").notNull(),
});

export const scenes = sqliteTable(
  "scenes",
  {
    id: text("id").primaryKey(), // `${missionId}:${key}`
    missionId: text("mission_id").notNull().references(() => missions.id, { onDelete: "cascade" }),
    key: text("key").notNull(),
    kind: text("kind").$type<SceneKind>().notNull(),
    title: json<L>("title").notNull(),
    body: json<L>("body").notNull(),
    variants: json<{ requires: Condition; body: L }[]>("variants").notNull().default([]),
    characterId: text("character_id").references(() => characters.id),
    hint: json<L>("hint"),
    onEnter: json<Effects>("on_enter"),
    routes: json<RouteDef[]>("routes").notNull().default([]),
    ending: json<{ key: string; tone: EndingTone; title: L }>("ending"),
    sortOrder: integer("sort_order").notNull().default(0),
    updatedAt: integer("updated_at").notNull(),
  },
  (t) => [uniqueIndex("scenes_mission_key_idx").on(t.missionId, t.key)],
);

/** Narrative branches: one row per choice offered by a scene. */
export const sceneChoices = sqliteTable(
  "scene_choices",
  {
    id: text("id").primaryKey(), // `${sceneId}:${key}`
    sceneId: text("scene_id").notNull().references(() => scenes.id, { onDelete: "cascade" }),
    missionId: text("mission_id").notNull().references(() => missions.id, { onDelete: "cascade" }),
    key: text("key").notNull(),
    label: json<L>("label").notNull(),
    requires: json<Condition>("requires"),
    lockedHint: json<L>("locked_hint"),
    effects: json<Effects>("effects"),
    nextSceneKey: text("next_scene_key").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [index("choices_scene_idx").on(t.sceneId), index("choices_mission_idx").on(t.missionId)],
);

export const evidence = sqliteTable(
  "evidence",
  {
    id: text("id").primaryKey(),
    missionId: text("mission_id").notNull().references(() => missions.id, { onDelete: "cascade" }),
    name: json<L>("name").notNull(),
    description: json<L>("description").notNull(),
    kind: text("kind").$type<EvidenceKind>().notNull(),
    /** Optional link to a verified fact this fictional clue draws on. */
    factId: text("fact_id").references(() => historicalFacts.id, { onDelete: "set null" }),
    sortOrder: integer("sort_order").notNull().default(0),
    updatedAt: integer("updated_at").notNull(),
  },
  (t) => [index("evidence_mission_idx").on(t.missionId)],
);

/** Clue relationships, revealed in the journal once both clues are held. */
export const evidenceLinks = sqliteTable(
  "evidence_links",
  {
    id: text("id").primaryKey(),
    missionId: text("mission_id").notNull().references(() => missions.id, { onDelete: "cascade" }),
    fromEvidenceId: text("from_evidence_id").notNull().references(() => evidence.id, { onDelete: "cascade" }),
    toEvidenceId: text("to_evidence_id").notNull().references(() => evidence.id, { onDelete: "cascade" }),
    relation: json<L>("relation").notNull(),
  },
  (t) => [index("links_mission_idx").on(t.missionId)],
);

/* ───────────── Player state ───────────── */

export const playerMissions = sqliteTable(
  "player_missions",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    missionId: text("mission_id").notNull().references(() => missions.id, { onDelete: "cascade" }),
    attempt: integer("attempt").notNull().default(1),
    status: text("status").$type<"active" | "completed" | "abandoned">().notNull().default("active"),
    state: json<RunState>("state").notNull(),
    endingKey: text("ending_key"),
    endingTone: text("ending_tone").$type<EndingTone>(),
    score: integer("score").notNull().default(0),
    startedAt: integer("started_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
    completedAt: integer("completed_at"),
  },
  (t) => [
    uniqueIndex("pm_user_mission_attempt_idx").on(t.userId, t.missionId, t.attempt),
    index("pm_user_idx").on(t.userId),
  ],
);

export const playerEvidence = sqliteTable(
  "player_evidence",
  {
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    evidenceId: text("evidence_id").notNull().references(() => evidence.id, { onDelete: "cascade" }),
    missionId: text("mission_id").notNull(),
    collectedAt: integer("collected_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.evidenceId] })],
);

export const dialogueMessages = sqliteTable(
  "dialogue_messages",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    missionId: text("mission_id").notNull(),
    characterId: text("character_id").notNull(),
    speaker: text("speaker").$type<"player" | "character">().notNull(),
    body: text("body").notNull(),
    provider: text("provider"),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [index("dialogue_user_mission_idx").on(t.userId, t.missionId)],
);

/** A check-in records only that it happened and how. Coordinates are never stored. */
export const checkIns = sqliteTable(
  "check_ins",
  {
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    locationId: text("location_id").notNull().references(() => locations.id, { onDelete: "cascade" }),
    method: text("method").$type<CheckInMethod>().notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.locationId] })],
);

export const savedLocations = sqliteTable(
  "saved_locations",
  {
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    locationId: text("location_id").notNull().references(() => locations.id, { onDelete: "cascade" }),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.locationId] })],
);

export const achievements = sqliteTable("achievements", {
  id: text("id").primaryKey(),
  title: json<L>("title").notNull(),
  description: json<L>("description").notNull(),
  icon: text("icon").notNull().default("star"),
  rule: json<AchievementRule>("rule").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  updatedAt: integer("updated_at").notNull(),
});

export const playerAchievements = sqliteTable(
  "player_achievements",
  {
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    achievementId: text("achievement_id").notNull().references(() => achievements.id, { onDelete: "cascade" }),
    earnedAt: integer("earned_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.achievementId] })],
);

/* ───────────── Editorial ───────────── */

export const contentRevisions = sqliteTable(
  "content_revisions",
  {
    id: text("id").primaryKey(),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id").notNull(),
    action: text("action").$type<"create" | "update" | "delete" | "publish" | "unpublish" | "restore">().notNull(),
    snapshot: json<unknown>("snapshot").notNull(),
    authorId: text("author_id").references(() => users.id, { onDelete: "set null" }),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [index("revisions_entity_idx").on(t.entityType, t.entityId)],
);

/** Admin overrides for interface strings; falls back to the built-in dictionaries. */
export const translations = sqliteTable(
  "translations",
  {
    key: text("key").notNull(),
    locale: text("locale").$type<"tr" | "en">().notNull(),
    value: text("value").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.key, t.locale] })],
);

/* ───────────── Analytics (aggregate only) ───────────── */

/** Events carry no user id and only a day bucket. */
export const analyticsEvents = sqliteTable(
  "analytics_events",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    type: text("type")
      .$type<"mission_started" | "mission_completed" | "location_viewed" | "check_in" | "location_saved" | "dialogue">()
      .notNull(),
    missionId: text("mission_id"),
    locationId: text("location_id"),
    detail: text("detail"),
    day: text("day").notNull(),
  },
  (t) => [index("events_type_day_idx").on(t.type, t.day)],
);

/** One row per user per active day; used only to compute aggregate retention. */
export const activityDays = sqliteTable(
  "activity_days",
  {
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    day: text("day").notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.day] })],
);
