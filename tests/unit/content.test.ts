import { describe, expect, it } from "vitest";
import { characters, achievements } from "@/content/characters";
import { missionDefs, toGraph } from "@/content/missions";
import { locations, routeGuides, sources } from "@/content/world";
import { validateGraph } from "@/engine/validate";

const REQUIRED_LOCATIONS = ["kaleici", "hadrian-gate", "old-harbor", "aspendos", "perge", "termessos", "side", "olympos"];
const both = (l: { tr: string; en: string }) => l.tr.trim().length > 0 && l.en.trim().length > 0;

describe("seed content: world", () => {
  it("covers every required Antalya location", () => {
    const ids = locations.map((l) => l.id);
    for (const id of REQUIRED_LOCATIONS) expect(ids).toContain(id);
  });

  it("places every location inside the Antalya region", () => {
    for (const l of locations) {
      expect(l.lat, l.id).toBeGreaterThan(36.2);
      expect(l.lat, l.id).toBeLessThan(37.2);
      expect(l.lng, l.id).toBeGreaterThan(30.3);
      expect(l.lng, l.id).toBeLessThan(31.6);
    }
  });

  it("gives every location bilingual copy, access info and safety notes", () => {
    for (const l of locations) {
      for (const field of [l.name, l.summary, l.description, l.accessInfo, l.safetyNotes]) expect(both(field), l.id).toBe(true);
    }
  });

  it("ties every historical fact to a recorded source", () => {
    const sourceIds = new Set(sources.map((s) => s.id));
    const factIds = new Set<string>();
    for (const l of locations) {
      expect(l.facts.length, l.id).toBeGreaterThan(0);
      for (const f of l.facts) {
        expect(sourceIds.has(f.sourceId), `${f.id} -> ${f.sourceId}`).toBe(true);
        expect(both(f.statement), f.id).toBe(true);
        expect(factIds.has(f.id), `duplicate fact ${f.id}`).toBe(false);
        factIds.add(f.id);
      }
    }
    for (const s of sources) expect(s.url).toMatch(/^https:\/\//);
  });

  it("builds route guides only from known locations", () => {
    const ids = new Set(locations.map((l) => l.id));
    for (const r of routeGuides) for (const id of r.locationIds) expect(ids.has(id), `${r.id} -> ${id}`).toBe(true);
  });
});

describe("seed content: missions", () => {
  it("ships at least ten missions with unique ids and chapters", () => {
    expect(missionDefs.length).toBeGreaterThanOrEqual(10);
    expect(new Set(missionDefs.map((m) => m.id)).size).toBe(missionDefs.length);
    expect(new Set(missionDefs.map((m) => m.chapter)).size).toBe(missionDefs.length);
  });

  it("keeps evidence ids globally unique", () => {
    const all = missionDefs.flatMap((m) => m.evidence.map((e) => e.id));
    expect(new Set(all).size).toBe(all.length);
  });

  const locationIds = new Set(locations.map((l) => l.id));
  const characterIds = new Set(characters.map((c) => c.id));
  const factIds = new Set(locations.flatMap((l) => l.facts.map((f) => f.id)));

  for (const def of missionDefs) {
    describe(def.id, () => {
      const report = validateGraph(toGraph(def), { fieldEvidenceId: def.fieldEvidenceId });

      it("is a valid, fully playable graph", () => {
        expect(report.errors).toEqual([]);
        expect(report.ok).toBe(true);
      });

      it("has at least 5 clues, 3 decision points and multiple endings, all reachable", () => {
        expect(report.stats.evidence).toBeGreaterThanOrEqual(5);
        expect(report.stats.decisionPoints).toBeGreaterThanOrEqual(3);
        expect(report.stats.endings.length).toBeGreaterThanOrEqual(2);
        expect([...report.stats.reachableEndings].sort()).toEqual([...report.stats.endings].sort());
      });

      it("references a real location, known characters and known facts", () => {
        expect(locationIds.has(def.locationId)).toBe(true);
        for (const c of def.characterIds) expect(characterIds.has(c), c).toBe(true);
        for (const s of def.scenes) if (s.characterId) expect(characterIds.has(s.characterId), s.characterId).toBe(true);
        for (const e of def.evidence) if (e.factId) expect(factIds.has(e.factId), e.factId).toBe(true);
        expect(def.evidence.some((e) => e.id === def.fieldEvidenceId)).toBe(true);
      });

      it("labels its premise as fiction in both languages", () => {
        expect(def.premise.tr).toMatch(/kurgu/i);
        expect(def.premise.en).toMatch(/fiction/i);
      });

      it("has complete bilingual text and clue relationships between known clues", () => {
        for (const s of def.scenes) {
          expect(both(s.title) && both(s.body), s.key).toBe(true);
          for (const c of s.choices ?? []) expect(both(c.label), `${s.key}.${c.key}`).toBe(true);
          for (const v of s.variants ?? []) expect(both(v.body), s.key).toBe(true);
        }
        const ids = new Set(def.evidence.map((e) => e.id));
        expect(def.links.length).toBeGreaterThanOrEqual(2);
        for (const l of def.links) {
          expect(ids.has(l.a) && ids.has(l.b), `${l.a} <-> ${l.b}`).toBe(true);
        }
      });
    });
  }
});

describe("seed content: characters and achievements", () => {
  const evidenceIds = new Set(missionDefs.flatMap((m) => m.evidence.map((e) => e.id)));

  it("gates character topics only on evidence that exists", () => {
    for (const c of characters) {
      expect(c.deflections.tr.length && c.deflections.en.length, c.id).toBeTruthy();
      for (const topic of c.topics) {
        for (const e of topic.requiresEvidence ?? []) expect(evidenceIds.has(e), `${c.id}.${topic.id} -> ${e}`).toBe(true);
      }
    }
  });

  it("points mission achievements at real missions", () => {
    const missionIds = new Set(missionDefs.map((m) => m.id));
    for (const a of achievements) if (a.rule.missionId) expect(missionIds.has(a.rule.missionId), a.id).toBe(true);
  });
});
