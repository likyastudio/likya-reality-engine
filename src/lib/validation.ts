import { z } from "zod";

export const localeSchema = z.enum(["tr", "en"]);

const displayName = z
  .string()
  .trim()
  .min(2, "Display name must be at least 2 characters.")
  .max(40, "Display name must be at most 40 characters.");
const email = z.email("Enter a valid email address.").max(254).transform((v) => v.trim().toLowerCase());
const password = z.string().min(10, "Password must be at least 10 characters.").max(200);

export const registerSchema = z.object({ displayName, email, password, locale: localeSchema.optional() });
export const loginSchema = z.object({ email, password: z.string().min(1).max(200) });
export const guestSchema = z.object({ locale: localeSchema.optional() }).optional();
export const upgradeSchema = z.object({ displayName: displayName.optional(), email, password });

export const prefsSchema = z.object({
  reducedMotion: z.boolean().optional(),
  highContrast: z.boolean().optional(),
  textScale: z.enum(["normal", "large", "xlarge"]).optional(),
  analyticsOptOut: z.boolean().optional(),
});

export const accountUpdateSchema = z
  .object({ displayName: displayName.optional(), locale: localeSchema.optional(), prefs: prefsSchema.optional() })
  .refine((v) => v.displayName !== undefined || v.locale !== undefined || v.prefs !== undefined, "Nothing to update.");

export const deleteAccountSchema = z.object({ confirm: z.literal("DELETE") });

export const startMissionSchema = z.object({ restart: z.boolean().optional() }).optional();
export const choiceSchema = z.object({ choiceKey: z.string().min(1).max(64) });
export const dialogueSchema = z.object({ message: z.string().trim().min(1, "Write a message first.").max(500, "Message is too long.") });

export const checkInSchema = z.discriminatedUnion("method", [
  z.object({
    method: z.literal("geo"),
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
    accuracy: z.number().min(0).max(100_000).optional(),
  }),
  z.object({ method: z.literal("manual") }),
]);

export const saveSchema = z.object({ saved: z.boolean() });

/* ───────────── Admin content schemas ───────────── */

const l10n = z.object({ tr: z.string().trim().min(1, "Turkish text is required."), en: z.string().trim().min(1, "English text is required.") });
const l10nOptional = z.object({ tr: z.string(), en: z.string() }).nullable().optional();
const slug = z.string().regex(/^[a-z0-9][a-z0-9-]{1,62}$/, "Use lowercase letters, digits and dashes.");
const status = z.enum(["draft", "published"]);

const condition = z
  .object({
    flags: z.array(z.string()).optional(),
    notFlags: z.array(z.string()).optional(),
    evidence: z.array(z.string()).optional(),
    notEvidence: z.array(z.string()).optional(),
    minTrust: z.record(z.string(), z.number()).optional(),
    maxTrust: z.record(z.string(), z.number()).optional(),
    minScore: z.number().optional(),
    checkedIn: z.boolean().optional(),
    minCompleted: z.number().int().min(0).optional(),
    minTriumphs: z.number().int().min(0).optional(),
  })
  .strict();

const effects = z
  .object({
    setFlags: z.array(z.string()).optional(),
    clearFlags: z.array(z.string()).optional(),
    grantEvidence: z.array(z.string()).optional(),
    trust: z.record(z.string(), z.number()).optional(),
    score: z.number().optional(),
  })
  .strict();

export const adminSchemas = {
  locations: z.object({
    id: slug,
    name: l10n,
    summary: l10n,
    description: l10n,
    category: z.enum(["ancient-city", "monument", "old-town", "harbor", "museum", "nature"]),
    district: z.string().trim().min(1).max(80),
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
    geofenceRadiusM: z.number().int().min(30).max(5000),
    accessInfo: l10n,
    safetyNotes: l10n,
    ticketed: z.boolean(),
    closureNote: l10nOptional,
    officialUrl: z.url().startsWith("https://", "Use an https:// link.").nullable().optional(),
    artMotif: z.string().trim().min(1).max(30),
    qrEnabled: z.boolean(),
    status,
    sortOrder: z.number().int().min(0).max(9999),
  }),
  sources: z.object({
    id: slug,
    title: z.string().trim().min(1).max(200),
    publisher: z.string().trim().min(1).max(120),
    url: z.url().startsWith("https://", "Use an https:// link."),
    accessedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD."),
    verification: z.enum(["direct", "indirect"]),
    note: z.string().max(600).nullable().optional(),
  }),
  facts: z.object({
    id: slug,
    locationId: z.string().min(1),
    sourceId: z.string().min(1),
    statement: l10n,
    period: z.string().max(60).nullable().optional(),
    status,
    sortOrder: z.number().int().min(0).max(9999),
  }),
  characters: z.object({
    id: slug,
    name: z.string().trim().min(1).max(80),
    role: l10n,
    bio: l10n,
    persona: z.string().trim().min(10).max(1200),
    voice: l10n,
    boundaries: l10n,
    topics: z.array(
      z.object({
        id: z.string().min(1),
        keywords: z.object({ tr: z.array(z.string()), en: z.array(z.string()) }),
        requiresEvidence: z.array(z.string()).optional(),
        answer: l10n,
        secretTerms: z.array(z.string()).optional(),
      }),
    ),
    deflections: z.object({ tr: z.array(z.string().min(1)).min(1), en: z.array(z.string().min(1)).min(1) }),
    accent: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex colour like #c9a45c."),
    status,
    sortOrder: z.number().int().min(0).max(9999),
  }),
  missions: z.object({
    id: slug,
    chapter: z.number().int().min(1).max(999),
    title: l10n,
    synopsis: l10n,
    premise: l10n,
    locationId: z.string().min(1),
    characterIds: z.array(z.string()),
    difficulty: z.number().int().min(1).max(3),
    durationMin: z.number().int().min(5).max(240),
    startScene: z.string().min(1),
    fieldEvidenceId: z.string().nullable().optional(),
    requiresCompleted: z.number().int().min(0).max(99),
    status,
  }),
  scenes: z.object({
    missionId: z.string().min(1),
    key: z.string().regex(/^[a-z0-9][a-z0-9-]{0,40}$/, "Use lowercase letters, digits and dashes."),
    kind: z.enum(["narrative", "dialogue", "decision", "ending"]),
    title: l10n,
    body: l10n,
    variants: z.array(z.object({ requires: condition, body: l10n })),
    characterId: z.string().nullable().optional(),
    hint: l10nOptional,
    onEnter: effects.nullable().optional(),
    routes: z.array(z.object({ requires: condition.optional(), next: z.string().min(1) })),
    ending: z.object({ key: z.string().min(1), tone: z.enum(["triumph", "bittersweet", "shadow"]), title: l10n }).nullable().optional(),
    sortOrder: z.number().int().min(0).max(9999),
    /** Narrative branches leaving this scene. Replaces the scene's existing branches. */
    choices: z.array(
      z.object({
        key: z.string().regex(/^[a-z0-9][a-z0-9-]{0,40}$/),
        label: l10n,
        requires: condition.nullable().optional(),
        lockedHint: l10nOptional,
        effects: effects.nullable().optional(),
        next: z.string().min(1),
      }),
    ),
  }),
  evidence: z.object({
    id: slug,
    missionId: z.string().min(1),
    name: l10n,
    description: l10n,
    kind: z.enum(["object", "document", "testimony", "observation", "photo"]),
    factId: z.string().nullable().optional(),
    sortOrder: z.number().int().min(0).max(9999),
  }),
  routes: z.object({
    id: slug,
    name: l10n,
    description: l10n,
    mode: z.enum(["walk", "drive"]),
    locationIds: z.array(z.string()).min(2, "A route needs at least two stops."),
    safetyNote: l10n,
    status,
    sortOrder: z.number().int().min(0).max(9999),
  }),
  achievements: z.object({
    id: slug,
    title: l10n,
    description: l10n,
    icon: z.string().trim().min(1).max(30),
    rule: z.object({
      type: z.enum(["missions_completed", "triumphs", "endings_discovered", "evidence_collected", "check_ins", "locations_saved", "mission_completed"]),
      count: z.number().int().min(1).optional(),
      missionId: z.string().optional(),
    }),
    sortOrder: z.number().int().min(0).max(9999),
  }),
  translations: z.object({
    key: z.string().regex(/^[a-zA-Z0-9_.-]{1,80}$/),
    locale: localeSchema,
    value: z.string().min(1).max(1000),
  }),
} as const;

export type AdminResource = keyof typeof adminSchemas;

export const adminUserUpdateSchema = z
  .object({ role: z.enum(["player", "editor", "admin"]).optional(), disabled: z.boolean().optional() })
  .refine((v) => v.role !== undefined || v.disabled !== undefined, "Nothing to update.");

export const publishSchema = z.object({ status });
