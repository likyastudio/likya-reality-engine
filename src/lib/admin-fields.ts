import type { AdminResource } from "./validation";

export type FieldType = "text" | "textarea" | "number" | "bool" | "select" | "l10n" | "l10nLong" | "json" | "list";

export interface AdminField {
  name: string;
  type: FieldType;
  options?: string[];
  help?: string;
  /** Identifier fields can be set on creation only. */
  lockOnEdit?: boolean;
  /** Empty input is stored as null. */
  nullable?: boolean;
}

export interface AdminResourceConfig {
  /** Column shown as the row title in lists. */
  titleField: string;
  hasStatus: boolean;
  /** Query parameter used to scope the list, if any. */
  scope?: "missionId" | "locationId";
  fields: AdminField[];
  defaults: Record<string, unknown>;
}

const L = { tr: "", en: "" };
const STATUS: AdminField = { name: "status", type: "select", options: ["draft", "published"] };
const SORT: AdminField = { name: "sortOrder", type: "number" };

export const ADMIN_CONFIG: Record<AdminResource, AdminResourceConfig> = {
  locations: {
    titleField: "name",
    hasStatus: true,
    fields: [
      { name: "id", type: "text", lockOnEdit: true, help: "lowercase-with-dashes" },
      { name: "name", type: "l10n" },
      { name: "summary", type: "l10n" },
      { name: "description", type: "l10nLong" },
      { name: "category", type: "select", options: ["ancient-city", "monument", "old-town", "harbor", "museum", "nature"] },
      { name: "district", type: "text" },
      { name: "lat", type: "number" },
      { name: "lng", type: "number" },
      { name: "geofenceRadiusM", type: "number", help: "30–5000 m" },
      { name: "ticketed", type: "bool" },
      { name: "accessInfo", type: "l10nLong" },
      { name: "safetyNotes", type: "l10nLong", help: "Required. Never direct players off marked paths or into closed areas." },
      { name: "closureNote", type: "l10nLong", nullable: true, help: "Fill in when the venue is closed; GPS and QR check-in are then disabled." },
      { name: "officialUrl", type: "text", nullable: true },
      { name: "artMotif", type: "select", options: ["gate", "oldtown", "harbor", "minaret", "theatre", "columns", "mountain", "temple", "forest", "coast", "museum", "waterfall", "compass"] },
      { name: "qrEnabled", type: "bool", help: "Only for approved, safe, public spots." },
      STATUS,
      SORT,
    ],
    defaults: { id: "", name: L, summary: L, description: L, category: "monument", district: "", lat: 36.88, lng: 30.7, geofenceRadiusM: 200, ticketed: false, accessInfo: L, safetyNotes: L, closureNote: null, officialUrl: null, artMotif: "coast", qrEnabled: false, status: "draft", sortOrder: 100 },
  },
  sources: {
    titleField: "title",
    hasStatus: false,
    fields: [
      { name: "id", type: "text", lockOnEdit: true },
      { name: "title", type: "text" },
      { name: "publisher", type: "text" },
      { name: "url", type: "text", help: "https:// only" },
      { name: "accessedOn", type: "text", help: "YYYY-MM-DD" },
      { name: "verification", type: "select", options: ["direct", "indirect"], help: "direct = you read the page yourself" },
      { name: "note", type: "textarea", nullable: true },
    ],
    defaults: { id: "", title: "", publisher: "", url: "https://", accessedOn: new Date().toISOString().slice(0, 10), verification: "direct", note: null },
  },
  facts: {
    titleField: "statement",
    hasStatus: true,
    scope: "locationId",
    fields: [
      { name: "id", type: "text", lockOnEdit: true },
      { name: "locationId", type: "text" },
      { name: "sourceId", type: "text", help: "Every fact must cite a recorded source." },
      { name: "statement", type: "l10nLong" },
      { name: "period", type: "text", nullable: true },
      STATUS,
      SORT,
    ],
    defaults: { id: "", locationId: "", sourceId: "", statement: L, period: null, status: "draft", sortOrder: 100 },
  },
  characters: {
    titleField: "name",
    hasStatus: true,
    fields: [
      { name: "id", type: "text", lockOnEdit: true },
      { name: "name", type: "text" },
      { name: "role", type: "l10n" },
      { name: "bio", type: "l10nLong" },
      { name: "persona", type: "textarea", help: "Used verbatim in the AI system prompt." },
      { name: "voice", type: "l10n" },
      { name: "boundaries", type: "l10nLong", help: "What this character does not know or will not say." },
      { name: "topics", type: "json", help: "Array of { id, keywords: {tr[], en[]}, requiresEvidence?, answer: {tr,en}, secretTerms? }" },
      { name: "deflections", type: "json", help: "{ tr: string[], en: string[] }" },
      { name: "accent", type: "text", help: "#rrggbb" },
      STATUS,
      SORT,
    ],
    defaults: { id: "", name: "", role: L, bio: L, persona: "", voice: L, boundaries: L, topics: [], deflections: { tr: [""], en: [""] }, accent: "#c9a45c", status: "draft", sortOrder: 100 },
  },
  missions: {
    titleField: "title",
    hasStatus: true,
    fields: [
      { name: "id", type: "text", lockOnEdit: true },
      { name: "chapter", type: "number" },
      { name: "title", type: "l10n" },
      { name: "synopsis", type: "l10nLong" },
      { name: "premise", type: "l10nLong", help: "Fictional premise. State clearly that it is fiction." },
      { name: "locationId", type: "text" },
      { name: "characterIds", type: "list" },
      { name: "difficulty", type: "number", help: "1–3" },
      { name: "durationMin", type: "number" },
      { name: "startScene", type: "text" },
      { name: "fieldEvidenceId", type: "text", nullable: true, help: "Clue granted by an on-site check-in." },
      { name: "requiresCompleted", type: "number", help: "Other missions that must be completed first." },
      STATUS,
    ],
    defaults: { id: "", chapter: 11, title: L, synopsis: L, premise: L, locationId: "", characterIds: [], difficulty: 1, durationMin: 20, startScene: "intro", fieldEvidenceId: null, requiresCompleted: 0, status: "draft" },
  },
  scenes: {
    titleField: "title",
    hasStatus: false,
    scope: "missionId",
    fields: [
      { name: "missionId", type: "text", lockOnEdit: true },
      { name: "key", type: "text", lockOnEdit: true },
      { name: "kind", type: "select", options: ["narrative", "dialogue", "decision", "ending"] },
      { name: "title", type: "l10n" },
      { name: "body", type: "l10nLong" },
      { name: "characterId", type: "text", nullable: true },
      { name: "hint", type: "l10nLong", nullable: true, help: "A nudge the character may give. Never the answer." },
      { name: "choices", type: "json", help: "Narrative branches: [{ key, label:{tr,en}, requires?, lockedHint?, effects?, next }]" },
      { name: "routes", type: "json", help: "Automatic branches: [{ requires?, next }] — last one must be unconditional." },
      { name: "variants", type: "json", help: "[{ requires, body:{tr,en} }] — first match replaces the body." },
      { name: "onEnter", type: "json", nullable: true, help: "{ grantEvidence?, setFlags?, trust?, score? }" },
      { name: "ending", type: "json", nullable: true, help: "{ key, tone: triumph|bittersweet|shadow, title:{tr,en} } for ending scenes" },
      SORT,
    ],
    defaults: { missionId: "", key: "", kind: "narrative", title: L, body: L, characterId: null, hint: null, choices: [], routes: [], variants: [], onEnter: null, ending: null, sortOrder: 100 },
  },
  evidence: {
    titleField: "name",
    hasStatus: false,
    scope: "missionId",
    fields: [
      { name: "id", type: "text", lockOnEdit: true },
      { name: "missionId", type: "text" },
      { name: "name", type: "l10n" },
      { name: "description", type: "l10nLong" },
      { name: "kind", type: "select", options: ["object", "document", "testimony", "observation", "photo"] },
      { name: "factId", type: "text", nullable: true, help: "Verified fact this fictional clue draws on." },
      SORT,
    ],
    defaults: { id: "", missionId: "", name: L, description: L, kind: "object", factId: null, sortOrder: 100 },
  },
  routes: {
    titleField: "name",
    hasStatus: true,
    fields: [
      { name: "id", type: "text", lockOnEdit: true },
      { name: "name", type: "l10n" },
      { name: "description", type: "l10nLong" },
      { name: "mode", type: "select", options: ["walk", "drive"] },
      { name: "locationIds", type: "list", help: "Stops in order." },
      { name: "safetyNote", type: "l10nLong" },
      STATUS,
      SORT,
    ],
    defaults: { id: "", name: L, description: L, mode: "walk", locationIds: [], safetyNote: L, status: "draft", sortOrder: 100 },
  },
  achievements: {
    titleField: "title",
    hasStatus: false,
    fields: [
      { name: "id", type: "text", lockOnEdit: true },
      { name: "title", type: "l10n" },
      { name: "description", type: "l10n" },
      { name: "icon", type: "select", options: ["footprint", "compass", "crown", "lantern", "branch", "scroll", "magnifier", "pin", "map", "bookmark", "star"] },
      { name: "rule", type: "json", help: "{ type, count?, missionId? }" },
      SORT,
    ],
    defaults: { id: "", title: L, description: L, icon: "star", rule: { type: "missions_completed", count: 1 }, sortOrder: 100 },
  },
  translations: {
    titleField: "key",
    hasStatus: false,
    fields: [
      { name: "key", type: "text", lockOnEdit: true, help: "Interface string key, e.g. home.title1" },
      { name: "locale", type: "select", options: ["tr", "en"], lockOnEdit: true },
      { name: "value", type: "textarea" },
    ],
    defaults: { key: "", locale: "tr", value: "" },
  },
};

/** Keeps only the fields the editor knows about, so server-managed columns are never posted back. */
export function toEditable(resource: AdminResource, record: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of ADMIN_CONFIG[resource].fields) out[f.name] = record[f.name] ?? ADMIN_CONFIG[resource].defaults[f.name] ?? null;
  return out;
}
