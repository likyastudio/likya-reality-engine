import { describe, expect, it } from "vitest";
import { missionDefs, toGraph } from "@/content/missions";
import { applyEffects, choose, DEFAULT_CONTEXT, grantExternalEvidence, meets, startRun, viewScene } from "@/engine/engine";
import { EngineError, type MissionGraph, type RunState } from "@/engine/types";
import { validateGraph } from "@/engine/validate";

const L = (s: string) => ({ tr: s, en: s });
const m01 = toGraph(missionDefs[0]);
const m10 = toGraph(missionDefs[9]);

function play(graph: MissionGraph, keys: string[], ctx = DEFAULT_CONTEXT, carried: string[] = []): RunState {
  let state = startRun(graph, carried).state;
  for (const key of keys) state = choose(graph, state, key, ctx).state;
  return state;
}

describe("conditions and effects", () => {
  const base: RunState = { scene: "a", flags: ["x"], evidence: ["e1"], trust: { defne: 2 }, score: 10, visited: [], path: [] };

  it("evaluates every kind of condition", () => {
    expect(meets(undefined, base, DEFAULT_CONTEXT)).toBe(true);
    expect(meets({ flags: ["x"], evidence: ["e1"], minTrust: { defne: 2 }, minScore: 10 }, base, DEFAULT_CONTEXT)).toBe(true);
    expect(meets({ flags: ["y"] }, base, DEFAULT_CONTEXT)).toBe(false);
    expect(meets({ notFlags: ["x"] }, base, DEFAULT_CONTEXT)).toBe(false);
    expect(meets({ notEvidence: ["e1"] }, base, DEFAULT_CONTEXT)).toBe(false);
    expect(meets({ minTrust: { defne: 3 } }, base, DEFAULT_CONTEXT)).toBe(false);
    expect(meets({ maxTrust: { defne: 1 } }, base, DEFAULT_CONTEXT)).toBe(false);
    expect(meets({ minTrust: { nobody: 1 } }, base, DEFAULT_CONTEXT)).toBe(false);
    expect(meets({ checkedIn: true }, base, DEFAULT_CONTEXT)).toBe(false);
    expect(meets({ checkedIn: true }, base, { ...DEFAULT_CONTEXT, checkedIn: true })).toBe(true);
    expect(meets({ minCompleted: 3, minTriumphs: 2 }, base, { checkedIn: false, completedMissions: 3, triumphs: 2 })).toBe(true);
    expect(meets({ minTriumphs: 3 }, base, { checkedIn: false, completedMissions: 9, triumphs: 2 })).toBe(false);
  });

  it("applies effects without mutating the previous state and reports only new evidence", () => {
    const { state, gained } = applyEffects(base, { setFlags: ["y"], clearFlags: ["x"], grantEvidence: ["e1", "e2"], trust: { defne: -1, selin: 1 }, score: 5 });
    expect(state.flags).toEqual(["y"]);
    expect(state.evidence).toEqual(["e1", "e2"]);
    expect(gained).toEqual(["e2"]);
    expect(state.trust).toEqual({ defne: 1, selin: 1 });
    expect(state.score).toBe(15);
    expect(base.flags).toEqual(["x"]);
    expect(base.evidence).toEqual(["e1"]);
  });
});

describe("running a mission", () => {
  it("starts at the first scene and grants its opening clues", () => {
    const { state, gained } = startRun(m01);
    expect(state.scene).toBe("intro");
    expect(gained).toEqual(["m01-envelope", "m01-rubbing"]);
    expect(viewScene(m01, state, DEFAULT_CONTEXT).choices.map((c) => c.key)).toEqual(["continue"]);
  });

  it("is deterministic: the same choices always give the same state", () => {
    const keys = ["continue", "paving", "continue", "wait", "continue", "document", "continue"];
    expect(play(m01, keys)).toEqual(play(m01, keys));
  });

  it("branches: different decisions reach different scenes, clues and endings", () => {
    const record = play(m01, ["continue", "paving", "continue", "wait", "continue", "document", "continue"]);
    const headline = play(m01, ["continue", "watcher", "continue", "tail", "continue", "publish", "continue"]);
    const pocket = play(m01, ["continue", "paving", "continue", "wait", "continue", "keep", "continue"]);
    expect(record.endingKey).toBe("record");
    expect(headline.endingKey).toBe("headline");
    expect(pocket.endingKey).toBe("pocket");
    expect(record.visited).toContain("defne-talk");
    expect(headline.visited).toContain("selin-talk");
    expect(record.evidence).toContain("m01-cart-grooves");
    expect(headline.evidence).not.toContain("m01-cart-grooves");
    expect(headline.evidence).toContain("m01-selin-photo");
    expect(record.score).toBeGreaterThan(pocket.score);
  });

  it("changes scene text according to earlier decisions", () => {
    const tailing = play(m01, ["continue", "watcher", "continue", "tail"]);
    const waiting = play(m01, ["continue", "paving", "continue", "wait"]);
    expect(tailing.scene).toBe("cafe");
    expect(viewScene(m01, tailing, DEFAULT_CONTEXT).body.en).not.toBe(viewScene(m01, waiting, DEFAULT_CONTEXT).body.en);
  });

  it("locks choices whose requirements are not met and refuses them server-side", () => {
    const atShadow = play(m01, ["continue", "paving", "continue"]);
    const view = viewScene(m01, atShadow, DEFAULT_CONTEXT);
    const tail = view.choices.find((c) => c.key === "tail")!;
    expect(tail.locked).toBe(true);
    expect(tail.lockedHint?.en).toBeTruthy();
    expect(() => choose(m01, atShadow, "tail", DEFAULT_CONTEXT)).toThrowError(EngineError);
    try {
      choose(m01, atShadow, "tail", DEFAULT_CONTEXT);
    } catch (e) {
      expect((e as EngineError).code).toBe("choice_locked");
    }
  });

  it("unlocks the on-site option only when the field note is held", () => {
    const without = play(m01, ["continue", "paving", "continue"]);
    expect(viewScene(m01, without, DEFAULT_CONTEXT).choices.find((c) => c.key === "sketch")!.locked).toBe(true);
    const withNote = play(m01, ["continue", "paving", "continue"], DEFAULT_CONTEXT, ["m01-field"]);
    expect(viewScene(m01, withNote, DEFAULT_CONTEXT).choices.find((c) => c.key === "sketch")!.locked).toBe(false);
    const midRun = grantExternalEvidence(m01, without, "m01-field");
    expect(viewScene(m01, midRun, DEFAULT_CONTEXT).choices.find((c) => c.key === "sketch")!.locked).toBe(false);
    expect(grantExternalEvidence(m01, without, "not-a-clue")).toBe(without);
  });

  it("rejects unknown choices and any move after the ending", () => {
    const start = startRun(m01).state;
    expect(() => choose(m01, start, "teleport", DEFAULT_CONTEXT)).toThrowError(/not offered|unknown_choice/);
    const ended = play(m01, ["continue", "paving", "continue", "wait", "continue", "keep", "continue"]);
    expect(viewScene(m01, ended, DEFAULT_CONTEXT).choices).toEqual([]);
    try {
      choose(m01, ended, "continue", DEFAULT_CONTEXT);
      expect.unreachable();
    } catch (e) {
      expect((e as EngineError).code).toBe("run_ended");
    }
  });

  it("records the path taken", () => {
    const s = play(m01, ["continue", "paving"]);
    expect(s.path).toEqual([{ scene: "intro", choice: "continue" }, { scene: "where", choice: "paving" }]);
  });
});

describe("ending calculation", () => {
  const toArchive = ["continue", "museum", "continue", "continue", "record-call", "museum-protected", "continue"];

  it("gives the finale's best ending only to players with enough earlier triumphs", () => {
    const veteran = play(m10, toArchive, { checkedIn: false, completedMissions: 9, triumphs: 3 });
    const newcomer = play(m10, toArchive, { checkedIn: false, completedMissions: 3, triumphs: 2 });
    expect(veteran.endingKey).toBe("open");
    expect(newcomer.endingKey).toBe("sealed");
  });

  it("routes the other finale endings by decision", () => {
    const ctx = { checkedIn: false, completedMissions: 9, triumphs: 9 };
    expect(play(m10, ["continue", "square", "continue", "continue", "refuse", "publish-all", "continue"], ctx).endingKey).toBe("headlines");
    expect(play(m10, ["continue", "workshop", "continue", "continue", "negotiate", "sell", "continue"], ctx).endingKey).toBe("sold");
    // Negotiating forfeits the best ending even if the list is then given to the museum.
    expect(play(m10, ["continue", "workshop", "continue", "continue", "negotiate", "museum-protected", "continue"], ctx).endingKey).toBe("sealed");
  });
});

describe("graph validation", () => {
  const scene = (key: string, extra: object = {}) => ({ key, kind: "narrative" as const, title: L(key), body: L(key), ...extra });
  const ending = (key: string) => ({ key, kind: "ending" as const, title: L(key), body: L(key), ending: { key, tone: "triumph" as const, title: L(key) } });
  const graph = (scenes: ReturnType<typeof scene>[] | object[], evidenceIds: string[] = []): MissionGraph => ({
    id: "t",
    startScene: "a",
    scenes: Object.fromEntries((scenes as { key: string }[]).map((s) => [s.key, s])) as MissionGraph["scenes"],
    evidenceIds,
  });
  const opts = { minEvidence: 0, minDecisions: 0 };

  it("accepts a minimal valid graph", () => {
    const g = graph([scene("a", { choices: [{ key: "go", label: L("go"), next: "end" }] }), ending("end")]);
    expect(validateGraph(g, opts).ok).toBe(true);
  });

  it("reports dangling links, dead ends, unreachable scenes and missing fallbacks", () => {
    const dangling = graph([scene("a", { choices: [{ key: "go", label: L("go"), next: "nowhere" }] }), ending("end")]);
    expect(validateGraph(dangling, opts).errors.join(" ")).toMatch(/missing scene "nowhere"/);

    const deadEnd = graph([scene("a"), ending("end")]);
    expect(validateGraph(deadEnd, opts).errors.join(" ")).toMatch(/dead end/);

    const unreachable = graph([scene("a", { choices: [{ key: "go", label: L("go"), next: "end" }] }), ending("end"), ending("other")]);
    expect(validateGraph(unreachable, opts).errors.join(" ")).toMatch(/"other" is unreachable/);

    const noFallback = graph([scene("a", { routes: [{ requires: { flags: ["never"] }, next: "end" }] }), ending("end")]);
    expect(validateGraph(noFallback, opts).errors.join(" ")).toMatch(/unconditional fallback/);
  });

  it("detects states where every choice is locked", () => {
    const stuck = graph([scene("a", { choices: [{ key: "go", label: L("go"), requires: { flags: ["never"] }, next: "end" }] }), ending("end")]);
    expect(validateGraph(stuck, opts).errors.join(" ")).toMatch(/stuck/);
  });

  it("enforces the minimum clue and decision counts and unknown evidence", () => {
    const g = graph([scene("a", { onEnter: { grantEvidence: ["ghost"] }, choices: [{ key: "go", label: L("go"), next: "end" }] }), ending("end")]);
    const report = validateGraph(g);
    expect(report.errors.join(" ")).toMatch(/unknown evidence "ghost"/);
    expect(report.errors.join(" ")).toMatch(/at least 5 clues/);
    expect(report.errors.join(" ")).toMatch(/at least 3 decision points/);
  });
});
