import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildSystemPrompt, clampReply, guardViolation, MAX_REPLY_CHARS } from "@/ai/guard";
import { generateReply, setAIProviderForTests } from "@/ai";
import { scriptedReply } from "@/ai/scripted";
import type { DialogueContext } from "@/ai/types";
import { characters } from "@/content/characters";
import { missionDefs } from "@/content/missions";
import { formatDistance, haversineMeters, pathLengthMeters, withinGeofence } from "@/lib/geo";
import { assertSameOrigin, HttpError, parseCookies } from "@/lib/http";
import { dictionaries, makeT } from "@/lib/i18n";
import { STRINGS } from "@/lib/i18n/strings";
import { safeNext } from "@/lib/nav";
import { hashPassword, verifyPassword } from "@/lib/password";
import { parseLocale, parsePrefs } from "@/lib/prefs";
import { rateLimit, resetRateLimits } from "@/lib/rate-limit";
import { adminSchemas, checkInSchema, dialogueSchema, registerSchema } from "@/lib/validation";
import { getMapConfig } from "@/map/provider";
import { ruleSatisfied, type PlayerStats } from "@/services/achievements";
import { suppress } from "@/services/analytics";

describe("geo", () => {
  const hadrian = { lat: 36.88523, lng: 30.70851 };
  const aspendos = { lat: 36.93889, lng: 31.17222 };

  it("computes great-circle distance", () => {
    expect(haversineMeters(hadrian, hadrian)).toBe(0);
    const d = haversineMeters(hadrian, aspendos);
    expect(d).toBeGreaterThan(41_000);
    expect(d).toBeLessThan(42_500);
    expect(pathLengthMeters([hadrian, aspendos, hadrian])).toBeCloseTo(2 * d, 3);
  });

  it("tests geofences, allowing capped GPS inaccuracy", () => {
    const near = { lat: hadrian.lat + 0.0005, lng: hadrian.lng }; // ~55 m north
    const far = { lat: hadrian.lat + 0.002, lng: hadrian.lng }; // ~220 m north
    expect(withinGeofence(near, hadrian, 150)).toBe(true);
    expect(withinGeofence(far, hadrian, 150)).toBe(false);
    expect(withinGeofence(far, hadrian, 150, 100)).toBe(true);
    // Claimed inaccuracy cannot stretch the fence without limit.
    expect(withinGeofence(aspendos, hadrian, 150, 90_000)).toBe(false);
  });

  it("formats distances per locale", () => {
    expect(formatDistance(432, "tr")).toBe("430 m");
    expect(formatDistance(1500, "tr")).toBe("1,5 km");
    expect(formatDistance(1500, "en")).toBe("1.5 km");
    expect(formatDistance(41_800, "en")).toBe("42 km");
  });
});

describe("passwords", () => {
  it("hashes with a random salt and verifies correctly", async () => {
    const a = await hashPassword("correct horse battery");
    const b = await hashPassword("correct horse battery");
    expect(a).not.toBe(b);
    expect(a.startsWith("scrypt$")).toBe(true);
    expect(await verifyPassword("correct horse battery", a)).toBe(true);
    expect(await verifyPassword("wrong horse battery", a)).toBe(false);
    expect(await verifyPassword("anything", null)).toBe(false);
    expect(await verifyPassword("anything", "garbage")).toBe(false);
  });
});

describe("http helpers", () => {
  it("parses cookies", () => {
    expect(parseCookies("a=1; likya_session=abc%20def; broken")).toEqual({ a: "1", likya_session: "abc def" });
    expect(parseCookies(null)).toEqual({});
  });

  it("rejects cross-origin mutations and allows same-origin ones", () => {
    const req = (origin?: string) => new Request("http://app.test/api/x", { method: "POST", headers: { host: "app.test", ...(origin ? { origin } : {}) } });
    expect(() => assertSameOrigin(req("http://app.test"))).not.toThrow();
    expect(() => assertSameOrigin(req())).not.toThrow();
    expect(() => assertSameOrigin(req("https://evil.example"))).toThrowError(HttpError);
    expect(() => assertSameOrigin(req("not a url"))).toThrowError(HttpError);
  });

  it("rate limits per key and window", () => {
    resetRateLimits();
    for (let i = 0; i < 3; i++) rateLimit("k", 3, 60_000);
    expect(() => rateLimit("k", 3, 60_000)).toThrowError(/Too many requests/);
    expect(() => rateLimit("other", 3, 60_000)).not.toThrow();
    resetRateLimits();
  });

  it("only allows same-site redirect targets", () => {
    expect(safeNext("/missions/m01")).toBe("/missions/m01");
    expect(safeNext("//evil.example")).toBe("/");
    expect(safeNext("https://evil.example")).toBe("/");
    expect(safeNext("/\\evil.example")).toBe("/");
    expect(safeNext(undefined)).toBe("/");
  });

  it("parses preference cookies defensively", () => {
    expect(parseLocale("en")).toBe("en");
    expect(parseLocale("de")).toBe("tr");
    expect(parsePrefs('{"highContrast":true,"textScale":"huge"}')).toMatchObject({ highContrast: true, textScale: "normal", reducedMotion: false });
    expect(parsePrefs("{not json")).toEqual({});
  });
});

describe("request validation", () => {
  it("validates registration input", () => {
    expect(registerSchema.safeParse({ displayName: "Ada", email: "ADA@Example.com ", password: "long enough pw" }).success).toBe(false); // trailing space is not a valid email
    const ok = registerSchema.parse({ displayName: "  Ada  ", email: "ADA@Example.com", password: "long enough pw" });
    expect(ok).toMatchObject({ displayName: "Ada", email: "ada@example.com" });
    expect(registerSchema.safeParse({ displayName: "A", email: "a@b.co", password: "long enough pw" }).success).toBe(false);
    expect(registerSchema.safeParse({ displayName: "Ada", email: "nope", password: "long enough pw" }).success).toBe(false);
    expect(registerSchema.safeParse({ displayName: "Ada", email: "a@b.co", password: "short" }).success).toBe(false);
  });

  it("validates check-ins and dialogue messages", () => {
    expect(checkInSchema.safeParse({ method: "manual" }).success).toBe(true);
    expect(checkInSchema.safeParse({ method: "geo", lat: 36.9, lng: 30.7 }).success).toBe(true);
    expect(checkInSchema.safeParse({ method: "geo", lat: 136.9, lng: 30.7 }).success).toBe(false);
    expect(checkInSchema.safeParse({ method: "geo" }).success).toBe(false);
    expect(checkInSchema.safeParse({ method: "teleport" }).success).toBe(false);
    expect(dialogueSchema.safeParse({ message: "   " }).success).toBe(false);
    expect(dialogueSchema.safeParse({ message: "x".repeat(501) }).success).toBe(false);
  });

  it("requires sourced, bilingual, https historical content in the admin schemas", () => {
    expect(adminSchemas.sources.safeParse({ id: "s1", title: "T", publisher: "P", url: "http://insecure.example", accessedOn: "2026-11-11", verification: "direct" }).success).toBe(false);
    expect(adminSchemas.facts.safeParse({ id: "f1", locationId: "x", sourceId: "", statement: { tr: "a", en: "b" }, status: "draft", sortOrder: 0 }).success).toBe(false);
    expect(adminSchemas.facts.safeParse({ id: "f1", locationId: "x", sourceId: "s", statement: { tr: "a", en: "" }, status: "draft", sortOrder: 0 }).success).toBe(false);
    expect(adminSchemas.scenes.shape.choices.safeParse([{ key: "go", label: { tr: "a", en: "b" }, next: "x", requires: { bogus: true } }]).success).toBe(false);
  });
});

describe("i18n", () => {
  it("has non-empty Turkish and English text for every key", () => {
    for (const [key, [tr, en]] of Object.entries(STRINGS)) {
      expect(tr.trim().length, `${key} (tr)`).toBeGreaterThan(0);
      expect(en.trim().length, `${key} (en)`).toBeGreaterThan(0);
    }
    expect(Object.keys(dictionaries.tr).sort()).toEqual(Object.keys(dictionaries.en).sort());
  });

  it("uses the same placeholders in both languages", () => {
    const vars = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const [key, [tr, en]] of Object.entries(STRINGS)) expect(vars(tr), key).toEqual(vars(en));
  });

  it("interpolates and falls back to the key", () => {
    const t = makeT(dictionaries.en);
    expect(t("mission.chapter", { n: 4 })).toBe("Chapter 4");
    expect(t("does.not.exist")).toBe("does.not.exist");
  });

  it("defines every key the source code uses", () => {
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const full = path.join(dir, name);
        if (statSync(full).isDirectory()) {
          if (name !== "content") walk(full);
        } else if (/\.tsx?$/.test(name)) files.push(full);
      }
    };
    walk(path.resolve("src"));
    const used = new Set<string>();
    const dynamic = new Set<string>();
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      for (const m of text.matchAll(/\bt\(\s*"([a-zA-Z0-9_.-]+)"/g)) used.add(m[1]);
      for (const m of text.matchAll(/\bfe\("\w+", "([a-zA-Z0-9_.]+)"/g)) used.add(m[1]);
      for (const m of text.matchAll(/\bt\(\s*`([a-zA-Z0-9_.-]+)\.\$\{/g)) dynamic.add(m[1]);
    }
    expect(used.size).toBeGreaterThan(200);
    for (const key of used) expect(STRINGS[key], `missing string "${key}"`).toBeDefined();
    for (const prefix of dynamic) expect(Object.keys(STRINGS).some((k) => k.startsWith(`${prefix}.`)), `no strings under "${prefix}."`).toBe(true);
    // Families of keys that are built at runtime.
    const families: Record<string, string[]> = {
      category: ["ancient-city", "monument", "old-town", "harbor", "museum", "nature"],
      kind: ["object", "document", "testimony", "observation", "photo"],
      tone: ["triumph", "bittersweet", "shadow"],
      progress: ["locked", "new", "active", "completed"],
      method: ["geo", "manual", "qr"],
      scene: ["narrative", "dialogue", "decision", "ending"],
      "admin.resource": Object.keys(adminSchemas),
      "settings.scale": ["normal", "large", "xlarge"],
      "routes.mode": ["walk", "drive"],
      nav: ["home", "map", "missions", "journal", "profile", "characters", "admin"],
    };
    for (const [prefix, members] of Object.entries(families)) for (const m of members) expect(STRINGS[`${prefix}.${m}`], `${prefix}.${m}`).toBeDefined();
  });
});

describe("map provider adapter", () => {
  it("defaults to OpenStreetMap and needs no key", () => {
    const c = getMapConfig({});
    expect(c.provider).toBe("osm");
    expect(c.attribution).toMatch(/OpenStreetMap/);
  });
  it("switches provider from configuration alone", () => {
    expect(getMapConfig({ provider: "maptiler", maptilerKey: "k e y" }).style).toContain("key=k%20e%20y");
    expect(getMapConfig({ provider: "custom", styleUrl: "https://tiles.example/style.json" }).style).toBe("https://tiles.example/style.json");
    expect(getMapConfig({ provider: "none" })).toMatchObject({ provider: "none", style: null });
  });
  it("falls back to OpenStreetMap when a provider is misconfigured", () => {
    expect(getMapConfig({ provider: "maptiler" }).provider).toBe("osm");
    expect(getMapConfig({ provider: "custom" }).provider).toBe("osm");
  });
});

describe("AI dialogue", () => {
  const defne = characters.find((c) => c.id === "defne")!;
  const m01 = missionDefs[0];
  const scene = m01.scenes.find((s) => s.key === "shadow")!;
  const ctx = (message: string, held: string[] = [], locale: "tr" | "en" = "en"): DialogueContext => ({
    locale,
    character: defne,
    mission: { id: m01.id, title: m01.title, premise: m01.premise },
    scene: { title: scene.title, body: scene.body, hint: scene.hint },
    heldEvidence: held.map((id) => ({ id, name: { tr: id, en: id }, description: { tr: "", en: "" } })),
    history: [],
    message,
  });

  it("answers an unlocked topic and deflects a locked one", () => {
    const locked = scriptedReply(ctx("What is that lantern mark?"));
    expect(defne.deflections.en).toContain(locked);
    expect(locked).not.toMatch(/Lantern Keepers/);
    const open = scriptedReply(ctx("What is that lantern mark?", ["m01-rubbing"]));
    expect(open).toMatch(/Lantern Keepers/);
  });

  it("gives the scene hint, not the solution, when asked for help", () => {
    expect(scriptedReply(ctx("I am stuck, any hint?"))).toBe(scene.hint!.en);
    expect(scriptedReply(ctx("Takıldım, bir ipucu verir misin?", [], "tr"))).toBe(scene.hint!.tr);
  });

  it("replies in Turkish with Turkish keywords and is deterministic", () => {
    const a = scriptedReply(ctx("Kapı ve imparator hakkında ne biliyorsun?", [], "tr"));
    expect(a).toMatch(/130/);
    expect(scriptedReply(ctx("xyzzy plugh"))).toBe(scriptedReply(ctx("xyzzy plugh")));
  });

  it("keeps locked knowledge and later story out of the model prompt", () => {
    const prompt = buildSystemPrompt(ctx("hello"));
    expect(prompt).not.toMatch(/Lantern Keepers\./i);
    expect(prompt).not.toMatch(/grandmother's/);
    expect(prompt).toMatch(/Never reveal the solution/);
    expect(prompt).toMatch(/Never present fiction as real history/);
    expect(prompt).toMatch(/no trespassing/);
    for (const s of m01.scenes.filter((x) => x.kind === "ending")) expect(prompt).not.toContain(s.body.en);
    expect(buildSystemPrompt(ctx("hello", ["m01-rubbing"]))).toMatch(/Lantern Keepers/);
  });

  it("discards model output that leaks locked terms or is empty, and clamps long replies", () => {
    expect(guardViolation("It is the mark of the LANTERN KEEPERS.", ctx("x"))).toMatch(/locked_term/);
    expect(guardViolation("It is the mark of the Lantern Keepers.", ctx("x", ["m01-rubbing"]))).toBeNull();
    expect(guardViolation("   ", ctx("x"))).toBe("empty");
    expect(guardViolation("Bu Fener Bekçileri'nin işareti.", ctx("x", [], "tr"))).toMatch(/locked_term/);
    const long = "A sentence that goes on. ".repeat(60);
    expect(clampReply(long).length).toBeLessThanOrEqual(MAX_REPLY_CHARS);
    expect(clampReply(long).endsWith(".")).toBe(true);
  });

  it("falls back to scripted lines when the provider fails or leaks", async () => {
    setAIProviderForTests({ name: "broken", reply: async () => { throw new Error("upstream timeout"); } });
    const failed = await generateReply(ctx("I am stuck, any hint?"));
    expect(failed).toEqual({ text: scene.hint!.en, provider: "scripted-fallback" });

    setAIProviderForTests({ name: "leaky", reply: async () => "They are the Lantern Keepers, and the token is in the café." });
    const leaked = await generateReply(ctx("who made the mark?"));
    expect(leaked.provider).toBe("scripted-fallback");
    expect(leaked.text).not.toMatch(/Lantern Keepers/);

    setAIProviderForTests({ name: "fine", reply: async () => "  Let us look at the evidence first.  " });
    expect(await generateReply(ctx("hello"))).toEqual({ text: "Let us look at the evidence first.", provider: "fine" });
    setAIProviderForTests(null);
  });
});

describe("achievements and analytics rules", () => {
  const stats: PlayerStats = { missionsCompleted: 5, triumphs: 2, endingsDiscovered: 7, evidenceCollected: 30, checkIns: 1, locationsSaved: 0, completedMissionIds: ["m01-three-arches"], totalScore: 0 };
  it("evaluates achievement rules", () => {
    expect(ruleSatisfied({ type: "missions_completed", count: 5 }, stats)).toBe(true);
    expect(ruleSatisfied({ type: "triumphs", count: 3 }, stats)).toBe(false);
    expect(ruleSatisfied({ type: "endings_discovered", count: 8 }, stats)).toBe(false);
    expect(ruleSatisfied({ type: "evidence_collected", count: 25 }, stats)).toBe(true);
    expect(ruleSatisfied({ type: "check_ins" }, stats)).toBe(true);
    expect(ruleSatisfied({ type: "locations_saved", count: 1 }, stats)).toBe(false);
    expect(ruleSatisfied({ type: "mission_completed", missionId: "m01-three-arches" }, stats)).toBe(true);
    expect(ruleSatisfied({ type: "mission_completed", missionId: "m10-pamphylian-compass" }, stats)).toBe(false);
  });
  it("withholds small groups from analytics", () => {
    expect(suppress(0, 3)).toEqual({ value: 0, suppressed: false });
    expect(suppress(2, 3)).toEqual({ value: null, suppressed: true });
    expect(suppress(3, 3)).toEqual({ value: 3, suppressed: false });
  });
});
